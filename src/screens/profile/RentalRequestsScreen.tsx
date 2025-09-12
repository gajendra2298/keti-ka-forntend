import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { useAppDispatch, useAppSelector } from '../../store';
import {
  getMyRequests,
  getMyProductRequests,
  updateRentalRequest,
  deleteRentalRequest,
} from '../../store/slices/rental-requests.slice';
import { RentalRequest } from '../../types/api';

interface RentalRequestItemProps {
  request: RentalRequest;
  onUpdate: (id: string, status: string) => void;
  onDelete: (id: string) => void;
  isMyRequest?: boolean;
}

function RentalRequestItem({ request, onUpdate, onDelete, isMyRequest = false }: RentalRequestItemProps) {
  const handleStatusUpdate = (newStatus: string) => {
    const statusMessages = {
      approved: 'approve',
      rejected: 'reject',
      completed: 'mark as completed',
    };

    Alert.alert(
      'Update Request',
      `Are you sure you want to ${statusMessages[newStatus as keyof typeof statusMessages]} this request?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Confirm', onPress: () => onUpdate(request.id, newStatus) },
      ]
    );
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Request',
      'Are you sure you want to delete this request?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => onDelete(request.id) },
      ]
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return '#FF9800';
      case 'approved':
        return '#4CAF50';
      case 'rejected':
        return '#f44336';
      case 'completed':
        return '#2196F3';
      default:
        return '#666';
    }
  };

  const canUpdateStatus = !isMyRequest && request.status === 'pending';
  const canDelete = isMyRequest && request.status === 'pending';

  return (
    <View style={styles.requestItem}>
      <View style={styles.requestHeader}>
        <Text style={styles.productName}>{request.product?.title || 'Product'}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(request.status) }]}>
          <Text style={styles.statusText}>{request.status.toUpperCase()}</Text>
        </View>
      </View>

      <View style={styles.requestDetails}>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Requested by:</Text> {request.requester?.name || 'Unknown'}
        </Text>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Duration:</Text> {request.duration} days
        </Text>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Start Date:</Text> {formatDate(request.startDate)}
        </Text>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>End Date:</Text> {formatDate(request.endDate)}
        </Text>
        {request.message && (
          <Text style={styles.detailText}>
            <Text style={styles.detailLabel}>Message:</Text> {request.message}
          </Text>
        )}
      </View>

      <View style={styles.requestActions}>
        {canUpdateStatus && (
          <>
            <TouchableOpacity
              style={[styles.actionButton, styles.approveButton]}
              onPress={() => handleStatusUpdate('approved')}
            >
              <Text style={styles.approveButtonText}>Approve</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.rejectButton]}
              onPress={() => handleStatusUpdate('rejected')}
            >
              <Text style={styles.rejectButtonText}>Reject</Text>
            </TouchableOpacity>
          </>
        )}

        {request.status === 'approved' && !isMyRequest && (
          <TouchableOpacity
            style={[styles.actionButton, styles.completeButton]}
            onPress={() => handleStatusUpdate('completed')}
          >
            <Text style={styles.completeButtonText}>Mark Complete</Text>
          </TouchableOpacity>
        )}

        {canDelete && (
          <TouchableOpacity
            style={[styles.actionButton, styles.deleteButton]}
            onPress={handleDelete}
          >
            <Text style={styles.deleteButtonText}>Delete</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

export default function RentalRequestsScreen() {
  const dispatch = useAppDispatch();
  const { myRequests, myProductRequests, isLoading, error } = useAppSelector(
    (state) => state.rentalRequests
  );
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'my-requests' | 'product-requests'>('my-requests');

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      await Promise.all([
        dispatch(getMyRequests()).unwrap(),
        dispatch(getMyProductRequests()).unwrap(),
      ]);
    } catch (error) {
      console.error('Failed to load rental requests:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadRequests();
    setRefreshing(false);
  };

  const handleUpdateRequest = async (id: string, status: string) => {
    try {
      await dispatch(updateRentalRequest({ id, requestData: { status } })).unwrap();
      Alert.alert('Success', 'Request updated successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to update request');
    }
  };

  const handleDeleteRequest = async (id: string) => {
    try {
      await dispatch(deleteRentalRequest(id)).unwrap();
      Alert.alert('Success', 'Request deleted successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to delete request');
    }
  };

  const renderRequest = ({ item }: { item: RentalRequest }) => (
    <RentalRequestItem
      request={item}
      onUpdate={handleUpdateRequest}
      onDelete={handleDeleteRequest}
      isMyRequest={activeTab === 'my-requests'}
    />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateTitle}>
        {activeTab === 'my-requests' ? 'No Rental Requests' : 'No Product Requests'}
      </Text>
      <Text style={styles.emptyStateText}>
        {activeTab === 'my-requests'
          ? "You haven't made any rental requests yet."
          : "You haven't received any rental requests for your products yet."}
      </Text>
    </View>
  );

  const currentData = activeTab === 'my-requests' ? myRequests : myProductRequests;

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Failed to load rental requests</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadRequests}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Rental Requests</Text>
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'my-requests' && styles.activeTab]}
          onPress={() => setActiveTab('my-requests')}
        >
          <Text style={[styles.tabText, activeTab === 'my-requests' && styles.activeTabText]}>
            My Requests ({myRequests.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'product-requests' && styles.activeTab]}
          onPress={() => setActiveTab('product-requests')}
        >
          <Text style={[styles.tabText, activeTab === 'product-requests' && styles.activeTabText]}>
            Product Requests ({myProductRequests.length})
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={currentData}
        renderItem={renderRequest}
        keyExtractor={(item, index) => item.id || (item as any)._id || `rental-request-${index}`}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#4CAF50',
  },
  tabText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
  },
  activeTabText: {
    color: '#4CAF50',
  },
  listContainer: {
    padding: 16,
    flexGrow: 1,
  },
  requestItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  productName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  requestDetails: {
    marginBottom: 16,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  detailLabel: {
    fontWeight: 'bold',
    color: '#333',
  },
  requestActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  approveButton: {
    backgroundColor: '#4CAF50',
  },
  approveButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  rejectButton: {
    backgroundColor: '#f44336',
  },
  rejectButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  completeButton: {
    backgroundColor: '#2196F3',
  },
  completeButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  deleteButton: {
    backgroundColor: '#f44336',
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyStateTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  errorText: {
    fontSize: 16,
    color: '#f44336',
    marginBottom: 16,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
