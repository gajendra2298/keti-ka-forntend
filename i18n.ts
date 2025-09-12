import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const resources = {
  en: {
    translation: {
      // Common
      "welcome": "Welcome to Khetiwala",
      "login": "Login",
      "signup": "Sign Up",
      "home": "Home",
      "orders": "My Orders",
      "cart": "Cart",
      "profile": "Profile",
      "chat": "Chat",
      "logout": "Logout",
      "save": "Save",
      "cancel": "Cancel",
      "confirm": "Confirm",
      "done": "Done",
      "back": "Back",
      "next": "Next",
      "search": "Search",
      "add": "Add",
      "edit": "Edit",
      "delete": "Delete",
      "loading": "Loading...",
      
      // Auth
      "signIn": "Sign in to your account",
      "createAccount": "Create your account",
      "email": "Email",
      "password": "Password",
      "confirmPassword": "Confirm Password",
      "name": "Name",
      "phone": "Phone No.",
      "signInButton": "Sign In",
      "signUpButton": "Sign Up",
      "forgotPassword": "Forgot Password?",
      "dontHaveAccount": "Don't have an account?",
      "alreadyHaveAccount": "Already have an account?",
      "signInWith": "Sign in with",
      "signUpWith": "Sign up with",
      
      // Home
      "recentSearches": "Recent searches",
      "popularCategories": "Popular categories",
      "tractor": "Tractor",
      "pickupTruck": "Pickup Truck",
      "hammer": "Hammer",
      "tools": "Tools",
      "trucks": "Trucks",
      
      // Product
      "productDetails": "Product Details",
      "productTitle": "Product Title",
      "productTags": "Product Tags",
      "productDescription": "Product Description",
      "price": "Price",
      "book": "Book",
      "addToCart": "Add to Cart",
      "estimatedDelivery": "Estimated Delivery",
      "total": "Total",
      "addAddress": "Add Address",
      
      // Address
      "addNewAddress": "Add New Address",
      "address": "Address",
      "street": "Street",
      "city": "City",
      "state": "State",
      "zipCode": "Zip Code",
      "saveAddressAs": "Save Address As",
      "deliveryAddress": "Delivery Address",
      "productList": "Product List",
      "confirmOrder": "Confirm Order",
      "orderSuccess": "Done! Your product has been successfully booked",
      "showProduct": "Show product",
      
      // Orders
      "purchasedItems": "Purchased Items",
      "rentItems": "Rent Items",
      "recentOrders": "Recent Orders",
      "pastOrders": "Past Orders",
      
      // Chat
      "chats": "Chats",
      "customerSupport": "Customer Support",
      "sendMessage": "Send a message",
      "typeMessage": "Type a message",
      "muteNotification": "Mute Notification",
      "customNotification": "Custom Notification",
      "protectedChat": "Protected Chat",
      "hideChatHistory": "Hide Chat History",
      "addToGroup": "Add To Group",
      "customColorChat": "Custom Color Chat",
      "customBackgroundChat": "Custom Background Chat",
      
      // Profile
      "yourProfile": "Your Profile",
      "saveChanges": "Save Changes",
      "editProfile": "Edit Profile",
      
      // Settings
      "settings": "Settings",
      "account": "Account",
      "myProduct": "My Product",
      "faqSupport": "FAQ & Support",
      "customerService": "Customer Service",
      "language": "Language",
      "english": "English",
      "hindi": "Hindi",
      "changeLanguage": "Change Language",
      
      // FAQ
      "faq": "FAQ",
      "frequentlyAskedQuestions": "Frequently Asked Questions",
      "howToOrder": "How to order?",
      "howToPay": "How to pay?",
      "deliveryTime": "What is the delivery time?",
      "returnPolicy": "What is the return policy?",
      "contactSupport": "Contact Support",
      
      // Add Product
      "addProduct": "Add Product",
      "addProductDetails": "Add Product Details",
      "productSaved": "Done! Your product has been successfully saved",
      
      // Navigation
      "searchTab": "Search",
      "addTab": "Add",
      "chatTab": "Chat",
      "profileTab": "Profile"
    }
  },
  hi: {
    translation: {
      // Common
      "welcome": "खेतीवाला में आपका स्वागत है",
      "login": "लॉगिन",
      "signup": "साइन अप करें",
      "home": "होम",
      "orders": "मेरे ऑर्डर",
      "cart": "कार्ट",
      "profile": "प्रोफ़ाइल",
      "chat": "चैट",
      "logout": "लॉगआउट",
      "save": "सेव करें",
      "cancel": "रद्द करें",
      "confirm": "पुष्टि करें",
      "done": "हो गया",
      "back": "वापस",
      "next": "आगे",
      "search": "खोजें",
      "add": "जोड़ें",
      "edit": "संपादित करें",
      "delete": "हटाएं",
      "loading": "लोड हो रहा है...",
      
      // Auth
      "signIn": "अपने खाते में साइन इन करें",
      "createAccount": "अपना खाता बनाएं",
      "email": "ईमेल",
      "password": "पासवर्ड",
      "confirmPassword": "पासवर्ड की पुष्टि करें",
      "name": "नाम",
      "phone": "फोन नंबर",
      "signInButton": "साइन इन",
      "signUpButton": "साइन अप",
      "forgotPassword": "पासवर्ड भूल गए?",
      "dontHaveAccount": "खाता नहीं है?",
      "alreadyHaveAccount": "पहले से खाता है?",
      "signInWith": "के साथ साइन इन करें",
      "signUpWith": "के साथ साइन अप करें",
      
      // Home
      "recentSearches": "हाल की खोजें",
      "popularCategories": "लोकप्रिय श्रेणियां",
      "tractor": "ट्रैक्टर",
      "pickupTruck": "पिकअप ट्रक",
      "hammer": "हथौड़ा",
      "tools": "उपकरण",
      "trucks": "ट्रक",
      
      // Product
      "productDetails": "उत्पाद विवरण",
      "productTitle": "उत्पाद शीर्षक",
      "productTags": "उत्पाद टैग",
      "productDescription": "उत्पाद विवरण",
      "price": "कीमत",
      "book": "बुक करें",
      "addToCart": "कार्ट में जोड़ें",
      "estimatedDelivery": "अनुमानित डिलीवरी",
      "total": "कुल",
      "addAddress": "पता जोड़ें",
      
      // Address
      "addNewAddress": "नया पता जोड़ें",
      "address": "पता",
      "street": "सड़क",
      "city": "शहर",
      "state": "राज्य",
      "zipCode": "पिन कोड",
      "saveAddressAs": "पता इस रूप में सेव करें",
      "deliveryAddress": "डिलीवरी पता",
      "productList": "उत्पाद सूची",
      "confirmOrder": "ऑर्डर की पुष्टि करें",
      "orderSuccess": "हो गया! आपका उत्पाद सफलतापूर्वक बुक हो गया है",
      "showProduct": "उत्पाद दिखाएं",
      
      // Orders
      "purchasedItems": "खरीदे गए आइटम",
      "rentItems": "किराए के आइटम",
      "recentOrders": "हाल के ऑर्डर",
      "pastOrders": "पिछले ऑर्डर",
      
      // Chat
      "chats": "चैट्स",
      "customerSupport": "ग्राहक सहायता",
      "sendMessage": "संदेश भेजें",
      "typeMessage": "संदेश टाइप करें",
      "muteNotification": "नोटिफिकेशन म्यूट करें",
      "customNotification": "कस्टम नोटिफिकेशन",
      "protectedChat": "संरक्षित चैट",
      "hideChatHistory": "चैट इतिहास छुपाएं",
      "addToGroup": "ग्रुप में जोड़ें",
      "customColorChat": "कस्टम रंग चैट",
      "customBackgroundChat": "कस्टम बैकग्राउंड चैट",
      
      // Profile
      "yourProfile": "आपकी प्रोफ़ाइल",
      "saveChanges": "परिवर्तन सेव करें",
      "editProfile": "प्रोफ़ाइल संपादित करें",
      
      // Settings
      "settings": "सेटिंग्स",
      "account": "खाता",
      "myProduct": "मेरा उत्पाद",
      "faqSupport": "एफएक्यू और सहायता",
      "customerService": "ग्राहक सेवा",
      "language": "भाषा",
      "english": "अंग्रेजी",
      "hindi": "हिंदी",
      "changeLanguage": "भाषा बदलें",
      
      // FAQ
      "faq": "एफएक्यू",
      "frequentlyAskedQuestions": "अक्सर पूछे जाने वाले प्रश्न",
      "howToOrder": "ऑर्डर कैसे करें?",
      "howToPay": "भुगतान कैसे करें?",
      "deliveryTime": "डिलीवरी का समय क्या है?",
      "returnPolicy": "वापसी की नीति क्या है?",
      "contactSupport": "सहायता से संपर्क करें",
      
      // Add Product
      "addProduct": "उत्पाद जोड़ें",
      "addProductDetails": "उत्पाद विवरण जोड़ें",
      "productSaved": "हो गया! आपका उत्पाद सफलतापूर्वक सेव हो गया है",
      
      // Navigation
      "searchTab": "खोजें",
      "addTab": "जोड़ें",
      "chatTab": "चैट",
      "profileTab": "प्रोफ़ाइल"
    }
  }
};

const LANGUAGE_DETECTOR = {
  type: 'languageDetector' as const,
  async: true,
  detect: async (callback: (lng: string) => void) => {
    try {
      const savedLanguage = await AsyncStorage.getItem('appLang');
      if (savedLanguage) {
        callback(savedLanguage);
      } else {
        callback('en');
      }
    } catch (error) {
      callback('en');
    }
  },
  init: () => {},
  cacheUserLanguage: async (lng: string) => {
    try {
      await AsyncStorage.setItem('appLang', lng);
    } catch (error) {
      console.error('Error saving language:', error);
    }
  },
};

i18n
  .use(LANGUAGE_DETECTOR)
  .use(initReactI18next)
  .init({
    compatibilityJSON: 'v4',
    resources,
    fallbackLng: 'en',
    debug: __DEV__,
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
