import { useEffect } from "react";
import homeMarkup from "./siteMarkup.html?raw";
import productDetailMarkup from "./productDetailMarkup.html?raw";
import checkoutMarkup from "./checkoutMarkup.html?raw";
import contactMarkup from "./contactMarkup.html?raw";
import accountMarkup from "./accountMarkup.html?raw";
import ordersMarkup from "./ordersMarkup.html?raw";
import authMarkup from "./authMarkup.html?raw";
import termsMarkup from "./termsMarkup.html?raw";
import refundsMarkup from "./refundsMarkup.html?raw";
import "./styles.css";

const CART_QUANTITY_STORAGE_KEY = "zoraya_cart_quantity";
const CART_ACTIVE_ENTRY_STORAGE_KEY = "zoraya_cart_active_entry";
const CHECKOUT_DETAILS_STORAGE_KEY = "zoraya_checkout_details";
const CONTACT_FORM_STORAGE_KEY = "zoraya_contact_form";
const ACCOUNT_DETAILS_STORAGE_KEY = "zoraya_account_details";
const AUTH_USERS_STORAGE_KEY = "zoraya_auth_users";
const AUTH_SESSION_STORAGE_KEY = "zoraya_auth_session";
const ORDERS_STORAGE_KEY = "zoraya_orders";
const PRODUCT_UNIT_PRICE = 799;
const PRODUCT_LINE = "Rooted Radiance";
const PRODUCT_NAME = "Moroccan Argan Hair Oil";
const PRODUCT_DESCRIPTION = "Lightweight gloss, soft finish, everyday repair.";
const PRODUCT_IMAGE_URL = "https://ik.imagekit.io/Falverra/Zoraya/Product%20photos/4.png";
const ORDER_STATUS_STEPS = ["Order Confirmed", "Dispatched", "Delivered"];
const AUTH_REDIRECT_VIEWS = new Set(["home", "product", "checkout", "contact", "account", "orders", "terms", "refunds"]);
const CASHFREE_SDK_URL = "https://sdk.cashfree.com/js/v3/cashfree.js";
let cashfreeSdkPromise = null;

const loadCashfreeSdk = () => {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Cashfree can only load in the browser."));
  }

  if (typeof window.Cashfree === "function") {
    return Promise.resolve(window.Cashfree);
  }

  if (cashfreeSdkPromise) {
    return cashfreeSdkPromise;
  }

  cashfreeSdkPromise = new Promise((resolve, reject) => {
    const existingScript = document.querySelector('script[data-cashfree-sdk="true"]');

    if (existingScript instanceof HTMLScriptElement) {
      existingScript.addEventListener("load", () => {
        if (typeof window.Cashfree === "function") {
          resolve(window.Cashfree);
          return;
        }

        reject(new Error("Cashfree SDK loaded, but Cashfree() was not available."));
      }, { once: true });
      existingScript.addEventListener("error", () => reject(new Error("Cashfree SDK could not be loaded.")), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = CASHFREE_SDK_URL;
    script.async = true;
    script.dataset.cashfreeSdk = "true";
    script.onload = () => {
      if (typeof window.Cashfree === "function") {
        resolve(window.Cashfree);
        return;
      }

      reject(new Error("Cashfree SDK loaded, but Cashfree() was not available."));
    };
    script.onerror = () => reject(new Error("Cashfree SDK could not be loaded."));
    document.head.appendChild(script);
  }).catch((error) => {
    cashfreeSdkPromise = null;
    throw error;
  });

  return cashfreeSdkPromise;
};

function App() {
  const searchParams = new URLSearchParams(window.location.search);
  const requestedView = searchParams.get("view");
  const requestedRedirectView = searchParams.get("redirect");
  const view =
    requestedView === "product" ||
    requestedView === "checkout" ||
    requestedView === "contact" ||
    requestedView === "account" ||
    requestedView === "auth" ||
    requestedView === "orders" ||
    requestedView === "terms" ||
    requestedView === "refunds"
      ? requestedView
      : "home";
  const redirectView = AUTH_REDIRECT_VIEWS.has(requestedRedirectView || "") ? requestedRedirectView : "";
  const pageMarkup =
    view === "product"
      ? productDetailMarkup
      : view === "checkout"
        ? checkoutMarkup
        : view === "contact"
          ? contactMarkup
          : view === "account"
            ? accountMarkup
            : view === "auth"
              ? authMarkup
            : view === "orders"
              ? ordersMarkup
            : view === "terms"
              ? termsMarkup
            : view === "refunds"
              ? refundsMarkup
            : homeMarkup;

  useEffect(() => {
    document.body.dataset.view = view;
    document.title =
      view === "product"
        ? "Rooted Radiance Product Detail | House of Zoraya"
        : view === "checkout"
          ? "Checkout | House of Zoraya"
          : view === "contact"
          ? "Contact Us | House of Zoraya"
          : view === "account"
            ? "My Account | House of Zoraya"
          : view === "auth"
                ? "Login | House of Zoraya"
              : view === "orders"
                ? "My Orders | House of Zoraya"
              : view === "terms"
                ? "Terms & Conditions | House of Zoraya"
              : view === "refunds"
                ? "Refunds & Cancellations | House of Zoraya"
              : "House of Zoraya";

    const topbar = document.querySelector(".topbar");
    const revealNodes = document.querySelectorAll(".reveal");
    const reelsTrack = document.querySelector("[data-reels-track]");
    const testimonialsStack = document.querySelector("[data-testimonials-stack]");
    const proofSection = document.querySelector("#proof");
    const productSliders = Array.from(document.querySelectorAll("[data-product-slider]"));
    const addToCartButtons = Array.from(document.querySelectorAll("[data-add-to-cart]"));
    const cartShell = document.querySelector("[data-cart-shell]");
    const cartDrawer = document.querySelector("[data-cart-drawer]");
    const cartItem = document.querySelector("[data-cart-item]");
    const cartEmpty = document.querySelector("[data-cart-empty]");
    const cartSubtotal = document.querySelector("[data-cart-subtotal]");
    const cartCheckout = document.querySelector("[data-cart-checkout]");
    const checkoutPage = document.querySelector("[data-checkout-page]");
    const checkoutForm = document.querySelector("[data-checkout-form]");
    const checkoutPhoneInput = document.querySelector("[data-checkout-phone]");
    const checkoutQuantity = document.querySelector("[data-checkout-quantity]");
    const checkoutSubtotalValue = document.querySelector("[data-checkout-subtotal]");
    const checkoutTotalValue = document.querySelector("[data-checkout-total]");
    const checkoutFeedback = document.querySelector("[data-checkout-feedback]");
    const contactPage = document.querySelector("[data-contact-page]");
    const contactForm = document.querySelector("[data-contact-form]");
    const contactPhoneInput = document.querySelector("[data-contact-phone]");
    const contactFeedback = document.querySelector("[data-contact-feedback]");
    const accountPage = document.querySelector("[data-account-page]");
    const accountForm = document.querySelector("[data-account-form]");
    const accountPhoneInput = document.querySelector("[data-account-phone]");
    const accountFeedback = document.querySelector("[data-account-feedback]");
    const accountValueNodes = Array.from(document.querySelectorAll("[data-account-value]"));
    const accountShell = document.querySelector("[data-account-shell]");
    const accountDialog = document.querySelector("[data-account-dialog]");
    const ordersPage = document.querySelector("[data-orders-page]");
    const ordersList = document.querySelector("[data-orders-list]");
    const ordersEmpty = document.querySelector("[data-orders-empty]");
    const ordersCount = document.querySelector("[data-orders-count]");
    const ordersLatestStatus = document.querySelector("[data-orders-latest-status]");
    const ordersLatestDate = document.querySelector("[data-orders-latest-date]");
    const ordersListCount = document.querySelector("[data-orders-list-count]");
    const authPage = document.querySelector("[data-auth-page]");
    const authGuestShell = document.querySelector("[data-auth-guest-shell]");
    const authSessionShell = document.querySelector("[data-auth-session-shell]");
    const authLoginForm = document.querySelector("[data-auth-login-form]");
    const authSignupForm = document.querySelector("[data-auth-signup-form]");
    const authLoginFeedback = document.querySelector("[data-auth-login-feedback]");
    const authSignupFeedback = document.querySelector("[data-auth-signup-feedback]");
    const authSessionName = document.querySelector("[data-auth-session-name]");
    const authSessionEmail = document.querySelector("[data-auth-session-email]");
    const authPanelKicker = document.querySelector("[data-auth-panel-kicker]");
    const authPanelTitle = document.querySelector("[data-auth-panel-title]");
    const authPanelIntro = document.querySelector("[data-auth-panel-intro]");
    const authTabButtons = Array.from(document.querySelectorAll("[data-auth-tab]"));
    const authGuestLinks = Array.from(document.querySelectorAll("[data-auth-guest]"));
    const authUserMenus = Array.from(document.querySelectorAll("[data-auth-user]"));
    const authSummaryNodes = Array.from(document.querySelectorAll("[data-auth-summary]"));
    const authProfileLinks = Array.from(document.querySelectorAll("[data-auth-profile]"));
    const authOrdersLinks = Array.from(document.querySelectorAll("[data-auth-orders]"));
    const authLogoutButtons = Array.from(document.querySelectorAll("[data-auth-logout]"));
    const magneticTags = Array.from(document.querySelectorAll("[data-magnetic-tag]"));
    const magneticPhotos = Array.from(document.querySelectorAll("[data-magnetic-photo]"));
    const magneticCards = Array.from(document.querySelectorAll("[data-magnetic-card]"));
    const mobileNavShell = document.querySelector("[data-mobile-nav-shell]");
    const mobileNavDrawer = document.querySelector("[data-mobile-nav-drawer]");
    const mobileNavOpenButtons = Array.from(document.querySelectorAll("[data-mobile-nav-open]"));
    const mobileNavCloseButtons = Array.from(document.querySelectorAll("[data-mobile-nav-close]"));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const supportsMagneticHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    const cleanupTasks = [];

    const syncTopbarState = () => {
      if (!topbar) {
        return;
      }

      topbar.classList.toggle("is-scrolled", window.scrollY > 24);
    };

    syncTopbarState();
    window.addEventListener("scroll", syncTopbarState, { passive: true });
    cleanupTasks.push(() => window.removeEventListener("scroll", syncTopbarState));

    const prepareReelVideo = (video) => {
      if (reducedMotion) {
        video.pause();
        video.removeAttribute("autoplay");
        return;
      }

      const startAt = Number.parseFloat(video.dataset.start || "0");
      const setStartTime = () => {
        if (video.dataset.startApplied === "true") {
          return;
        }

        if (Number.isFinite(startAt) && startAt > 0) {
          const safeStart = video.duration
            ? Math.min(startAt, Math.max(video.duration - 0.1, 0))
            : startAt;

          try {
            video.currentTime = safeStart;
          } catch (error) {
            void error;
          }
        }

        video.dataset.startApplied = "true";
      };

      if (video.readyState >= 1) {
        setStartTime();
      } else {
        video.addEventListener("loadedmetadata", setStartTime, { once: true });
      }
    };

    const playReelVideo = (video) => {
      if (reducedMotion) {
        return;
      }

      prepareReelVideo(video);
      video.play().catch(() => {
      });
    };

    const populateProductPhotoSpirals = () => {
      const spiralRoots = Array.from(document.querySelectorAll("[data-spiral-label]"));

      spiralRoots.forEach((spiralRoot) => {
        const label = spiralRoot.dataset.spiralLabel?.trim();
        const textPath = spiralRoot.querySelector("textPath");

        if (!label || !textPath) {
          return;
        }

        const ringLabel = label.toUpperCase();
        const repeatCount = Math.max(5, Math.ceil(112 / (ringLabel.length + 5)));
        const spiralCopy = `${Array.from({ length: repeatCount }, () => ringLabel).join("  •  ")}  •`;
        textPath.textContent = spiralCopy;
      });
    };

    const readStoredCartQuantity = () => {
      const storedValue = window.localStorage.getItem(CART_QUANTITY_STORAGE_KEY);
      const parsedValue = Number.parseInt(storedValue || "", 10);

      if (!Number.isFinite(parsedValue) || parsedValue < 0) {
        return 0;
      }

      return parsedValue;
    };

    const readStoredActiveCartEntry = () => window.sessionStorage.getItem(CART_ACTIVE_ENTRY_STORAGE_KEY) || "";

    const writeStoredActiveCartEntry = (entryKey) => {
      if (entryKey) {
        window.sessionStorage.setItem(CART_ACTIVE_ENTRY_STORAGE_KEY, entryKey);
        return;
      }

      window.sessionStorage.removeItem(CART_ACTIVE_ENTRY_STORAGE_KEY);
    };

    const createViewHref = (nextView, nextRedirect = "") => {
      const params = new URLSearchParams();

      if (nextView && nextView !== "home") {
        params.set("view", nextView);
      }

      if (nextView === "auth" && nextRedirect && AUTH_REDIRECT_VIEWS.has(nextRedirect)) {
        params.set("redirect", nextRedirect);
      }

      const query = params.toString();
      return query ? `?${query}` : "?";
    };

    const createBlankAccountDetails = () => ({
      name: "",
      email: "",
      number: "+91",
      house_flat: "",
      full_address: "",
      city: "",
      state: "",
      pin_code: "",
    });

    const normalizeAccountDetails = (details) => {
      const fallbackDetails = createBlankAccountDetails();

      return Object.fromEntries(
        Object.keys(fallbackDetails).map((fieldName) => [
          fieldName,
          typeof details?.[fieldName] === "string" ? details[fieldName] : fallbackDetails[fieldName],
        ])
      );
    };

    const normalizeEmail = (value) => String(value || "").trim().toLowerCase();

    const escapeHtml = (value) =>
      String(value).replace(/[&<>"']/g, (character) => {
        const replacements = {
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        };

        return replacements[character] || character;
      });

    const hasStoredAccountDetails = (details) =>
      Object.entries(details).some(([fieldName, fieldValue]) =>
        fieldName === "number" ? fieldValue.trim() && fieldValue.trim() !== "+91" : fieldValue.trim()
      );

    const createUserId = () => `user_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
    const createOrderId = (seed = Date.now()) => `HOZ-${String(seed).slice(-8).padStart(8, "0")}`;

    const normalizeUserRecord = (user) => {
      const email = normalizeEmail(user?.email || user?.details?.email);
      const details = normalizeAccountDetails({
        ...(user?.details || {}),
        email,
      });

      return {
        id: typeof user?.id === "string" && user.id.trim() ? user.id.trim() : createUserId(),
        email,
        password: typeof user?.password === "string" ? user.password : "",
        createdAt:
          typeof user?.createdAt === "string" && !Number.isNaN(Date.parse(user.createdAt))
            ? new Date(user.createdAt).toISOString()
            : new Date().toISOString(),
        details,
      };
    };

    const readStoredUsers = () => {
      const savedUsersRaw = window.localStorage.getItem(AUTH_USERS_STORAGE_KEY);

      if (!savedUsersRaw) {
        return [];
      }

      try {
        const savedUsers = JSON.parse(savedUsersRaw);

        if (!Array.isArray(savedUsers)) {
          return [];
        }

        return savedUsers
          .map((user) => normalizeUserRecord(user))
          .filter((user) => Boolean(user.email));
      } catch (error) {
        void error;
        return [];
      }
    };

    const writeStoredUsers = (users) => {
      const normalizedUsers = Array.isArray(users)
        ? users
            .map((user) => normalizeUserRecord(user))
            .filter((user) => Boolean(user.email))
        : [];

      window.localStorage.setItem(AUTH_USERS_STORAGE_KEY, JSON.stringify(normalizedUsers));
      return normalizedUsers;
    };

    const readSessionUserId = () => window.localStorage.getItem(AUTH_SESSION_STORAGE_KEY) || "";

    const writeSessionUserId = (userId) => {
      if (userId) {
        window.localStorage.setItem(AUTH_SESSION_STORAGE_KEY, userId);
        return;
      }

      window.localStorage.removeItem(AUTH_SESSION_STORAGE_KEY);
    };

    const readCurrentUser = () => {
      const currentSessionUserId = readSessionUserId();

      if (!currentSessionUserId) {
        return null;
      }

      return readStoredUsers().find((user) => user.id === currentSessionUserId) || null;
    };

    const getUserDisplayName = (user) => {
      const name = user?.details?.name?.trim() || "";
      return name ? name.split(/\s+/)[0] : "Account";
    };

    const createUserRecord = ({ name = "", email = "", password = "" }) => {
      const normalizedEmailValue = normalizeEmail(email);
      const normalizedDetails = normalizeAccountDetails({
        name: String(name || "").trim(),
        email: normalizedEmailValue,
      });

      return normalizeUserRecord({
        id: createUserId(),
        email: normalizedEmailValue,
        password,
        createdAt: new Date().toISOString(),
        details: normalizedDetails,
      });
    };

    const findUserByEmail = (email) => readStoredUsers().find((user) => user.email === normalizeEmail(email)) || null;

    const createUserAccount = ({ name, email, password }) => {
      const normalizedEmailValue = normalizeEmail(email);

      if (!normalizedEmailValue) {
        return {
          error: "Enter a valid email address.",
        };
      }

      if (findUserByEmail(normalizedEmailValue)) {
        return {
          error: "An account with this email already exists.",
        };
      }

      const nextUser = createUserRecord({
        name,
        email: normalizedEmailValue,
        password,
      });

      writeStoredUsers([...readStoredUsers(), nextUser]);

      return {
        user: nextUser,
      };
    };

    const authenticateUser = (email, password) => {
      const matchedUser = findUserByEmail(email);

      if (!matchedUser || matchedUser.password !== password) {
        return null;
      }

      return matchedUser;
    };

    const saveUserRecord = (updatedUser) => {
      const users = readStoredUsers();
      const userIndex = users.findIndex((user) => user.id === updatedUser.id);

      if (userIndex < 0) {
        return null;
      }

      const normalizedUser = normalizeUserRecord(updatedUser);
      users[userIndex] = normalizedUser;
      writeStoredUsers(users);
      return normalizedUser;
    };

    const updateUserDetails = (userId, details) => {
      const users = readStoredUsers();
      const userIndex = users.findIndex((user) => user.id === userId);

      if (userIndex < 0) {
        return {
          error: "We couldn't find this account anymore. Please log in again.",
        };
      }

      const existingUser = users[userIndex];
      const normalizedDetails = normalizeAccountDetails(details);
      const nextEmail = normalizeEmail(normalizedDetails.email || existingUser.email);

      if (!nextEmail) {
        return {
          error: "Enter a valid email address.",
        };
      }

      const duplicateUser = users.find((user) => user.id !== userId && user.email === nextEmail);

      if (duplicateUser) {
        return {
          error: "That email is already linked to another account.",
        };
      }

      const nextUser = normalizeUserRecord({
        ...existingUser,
        email: nextEmail,
        details: {
          ...normalizedDetails,
          email: nextEmail,
        },
      });

      users[userIndex] = nextUser;
      writeStoredUsers(users);

      return {
        user: nextUser,
      };
    };

    const normalizeOrderStatus = (status) =>
      ORDER_STATUS_STEPS.includes(status) ? status : ORDER_STATUS_STEPS[0];

    const normalizeOrderRecord = (order, index = 0) => {
      const quantityValue = Number.parseInt(String(order?.quantity ?? ""), 10);
      const quantity = Number.isFinite(quantityValue) && quantityValue > 0 ? quantityValue : 1;
      const details = normalizeAccountDetails(order?.details || {});
      const placedAtSource =
        typeof order?.placedAt === "string" && !Number.isNaN(Date.parse(order.placedAt))
          ? order.placedAt
          : new Date(Date.now() - index * 3_600_000).toISOString();
      const placedAt = new Date(placedAtSource).toISOString();
      const id =
        typeof order?.id === "string" && order.id.trim() ? order.id.trim() : createOrderId(Date.parse(placedAt) || Date.now());

      return {
        id,
        placedAt,
        quantity,
        details,
        status: normalizeOrderStatus(order?.status),
      };
    };

    const sortOrders = (orders) =>
      [...orders].sort((leftOrder, rightOrder) => Date.parse(rightOrder.placedAt) - Date.parse(leftOrder.placedAt));

    const normalizeOrdersStore = (store) => {
      const sourceUsers = typeof store?.users === "object" && store?.users && !Array.isArray(store.users) ? store.users : {};
      const users = Object.fromEntries(
        Object.entries(sourceUsers).map(([userId, userOrders]) => [
          userId,
          Array.isArray(userOrders) ? sortOrders(userOrders.map((order, index) => normalizeOrderRecord(order, index))) : [],
        ])
      );
      const guest = Array.isArray(store?.guest) ? sortOrders(store.guest.map((order, index) => normalizeOrderRecord(order, index))) : [];

      return {
        guest,
        users,
      };
    };

    const readStoredOrdersStore = () => {
      const savedOrdersRaw = window.localStorage.getItem(ORDERS_STORAGE_KEY);

      if (!savedOrdersRaw) {
        return {
          guest: [],
          users: {},
        };
      }

      try {
        const savedOrders = JSON.parse(savedOrdersRaw);

        if (Array.isArray(savedOrders)) {
          return normalizeOrdersStore({
            guest: savedOrders,
            users: {},
          });
        }

        if (!savedOrders || typeof savedOrders !== "object") {
          return {
            guest: [],
            users: {},
          };
        }

        return normalizeOrdersStore(savedOrders);
      } catch (error) {
        void error;
        return {
          guest: [],
          users: {},
        };
      }
    };

    const writeStoredOrdersStore = (store) => {
      const normalizedStore = normalizeOrdersStore(store);
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(normalizedStore));
      return normalizedStore;
    };

    const readGuestOrders = () => readStoredOrdersStore().guest || [];

    const writeGuestOrders = (orders) => {
      const storedOrders = readStoredOrdersStore();
      storedOrders.guest = Array.isArray(orders)
        ? sortOrders(orders.map((order, index) => normalizeOrderRecord(order, index)))
        : [];

      return writeStoredOrdersStore(storedOrders).guest || [];
    };

    const clearGuestOrders = () => {
      const storedOrders = readStoredOrdersStore();
      storedOrders.guest = [];
      writeStoredOrdersStore(storedOrders);
    };

    const readOrdersForUser = (userId) => {
      if (!userId) {
        return [];
      }

      return readStoredOrdersStore().users[userId] || [];
    };

    const writeOrdersForUser = (userId, orders) => {
      const storedOrders = readStoredOrdersStore();
      storedOrders.users[userId] = Array.isArray(orders)
        ? sortOrders(orders.map((order, index) => normalizeOrderRecord(order, index)))
        : [];

      return writeStoredOrdersStore(storedOrders).users[userId] || [];
    };

    const normalizeCheckoutState = (state) => {
      const quantityValue = Number.parseInt(String(state?.quantity ?? ""), 10);
      const quantity = Number.isFinite(quantityValue) && quantityValue > 0 ? quantityValue : Math.max(1, readStoredCartQuantity() || 1);
      const paymentStatus = typeof state?.paymentStatus === "string" ? state.paymentStatus.trim().toUpperCase() : "";

      return {
        quantity,
        details: normalizeAccountDetails(state?.details || {}),
        orderId: typeof state?.orderId === "string" ? state.orderId.trim() : "",
        paymentStatus,
      };
    };

    const readStoredCheckoutState = () => {
      const savedDetailsRaw = window.sessionStorage.getItem(CHECKOUT_DETAILS_STORAGE_KEY);

      if (!savedDetailsRaw) {
        return null;
      }

      try {
        return normalizeCheckoutState(JSON.parse(savedDetailsRaw));
      } catch (error) {
        void error;
        return null;
      }
    };

    const writeStoredCheckoutState = (nextState) => {
      const normalizedState = normalizeCheckoutState(nextState);
      window.sessionStorage.setItem(CHECKOUT_DETAILS_STORAGE_KEY, JSON.stringify(normalizedState));
      return normalizedState;
    };

    const readStoredCheckoutDetails = () => readStoredCheckoutState()?.details || null;

    const readStoredGuestAccountDetails = () => {
      const savedAccountRaw = window.localStorage.getItem(ACCOUNT_DETAILS_STORAGE_KEY);

      if (!savedAccountRaw) {
        return null;
      }

      try {
        return normalizeAccountDetails(JSON.parse(savedAccountRaw));
      } catch (error) {
        void error;
        return null;
      }
    };

    const writeStoredGuestAccountDetails = (details) => {
      window.localStorage.setItem(ACCOUNT_DETAILS_STORAGE_KEY, JSON.stringify(normalizeAccountDetails(details)));
    };

    const clearGuestIdentityDrafts = () => {
      window.localStorage.removeItem(ACCOUNT_DETAILS_STORAGE_KEY);
      window.sessionStorage.removeItem(CHECKOUT_DETAILS_STORAGE_KEY);
      clearGuestOrders();
    };

    const currentUser = readCurrentUser();

    const readPreferredAccountDetails = () => {
      const activeUser = readCurrentUser();

      if (activeUser && hasStoredAccountDetails(activeUser.details)) {
        return normalizeAccountDetails(activeUser.details);
      }

      const storedCheckoutDetails = readStoredCheckoutDetails();

      if (storedCheckoutDetails && hasStoredAccountDetails(storedCheckoutDetails)) {
        return storedCheckoutDetails;
      }

      const storedAccountDetails = readStoredGuestAccountDetails();

      if (storedAccountDetails && hasStoredAccountDetails(storedAccountDetails)) {
        return storedAccountDetails;
      }

      return createBlankAccountDetails();
    };

    const createOrderRecord = ({ id = "", quantity = 1, details = {}, status = ORDER_STATUS_STEPS[0], placedAt = new Date().toISOString() }) =>
      normalizeOrderRecord({
        id: id || createOrderId(Date.now()),
        quantity,
        details,
        status,
        placedAt,
      });

    const upsertOrderForUser = (userId, details, quantity, orderId = "") => {
      if (!userId) {
        return null;
      }

      const storedOrders = readOrdersForUser(userId);
      const existingIndex = orderId ? storedOrders.findIndex((order) => order.id === orderId) : -1;
      const existingOrder = existingIndex >= 0 ? storedOrders[existingIndex] : null;
      const nextOrder = createOrderRecord({
        id: existingOrder?.id || orderId || "",
        quantity,
        details,
        status: existingOrder?.status || ORDER_STATUS_STEPS[0],
        placedAt: existingOrder?.placedAt || new Date().toISOString(),
      });
      const nextOrders = [...storedOrders];

      if (existingIndex >= 0) {
        nextOrders[existingIndex] = nextOrder;
      } else {
        nextOrders.unshift(nextOrder);
      }

      writeOrdersForUser(userId, nextOrders);
      return nextOrder;
    };

    const upsertGuestOrder = (details, quantity, orderId = "") => {
      const storedOrders = readGuestOrders();
      const existingIndex = orderId ? storedOrders.findIndex((order) => order.id === orderId) : -1;
      const existingOrder = existingIndex >= 0 ? storedOrders[existingIndex] : null;
      const nextOrder = createOrderRecord({
        id: existingOrder?.id || orderId || "",
        quantity,
        details,
        status: existingOrder?.status || ORDER_STATUS_STEPS[0],
        placedAt: existingOrder?.placedAt || new Date().toISOString(),
      });
      const nextOrders = [...storedOrders];

      if (existingIndex >= 0) {
        nextOrders[existingIndex] = nextOrder;
      } else {
        nextOrders.unshift(nextOrder);
      }

      writeGuestOrders(nextOrders);
      return nextOrder;
    };

    const syncGuestDraftsToUser = (userId) => {
      const activeUser = readStoredUsers().find((user) => user.id === userId) || null;

      if (!activeUser) {
        return null;
      }

      const guestDetails = readStoredGuestAccountDetails();
      const checkoutState = readStoredCheckoutState();
      const mergedSource =
        checkoutState?.details && hasStoredAccountDetails(checkoutState.details)
          ? checkoutState.details
          : guestDetails && hasStoredAccountDetails(guestDetails)
            ? guestDetails
            : null;
      let nextUser = activeUser;

      if (mergedSource) {
        const mergedDetails = normalizeAccountDetails({
          ...activeUser.details,
          ...mergedSource,
          email: activeUser.email,
        });
        const updatedUserResult = updateUserDetails(userId, mergedDetails);

        if (!updatedUserResult.error && updatedUserResult.user) {
          nextUser = updatedUserResult.user;
        }
      }

      const guestOrders = readGuestOrders();

      if (guestOrders.length) {
        const existingUserOrders = readOrdersForUser(userId);
        const mergedOrders = [...existingUserOrders];

        guestOrders.forEach((guestOrder) => {
          const mergedOrderDetails = normalizeAccountDetails({
            ...nextUser.details,
            ...guestOrder.details,
            email: guestOrder.details.email.trim() || nextUser.email,
          });
          const nextOrder = createOrderRecord({
            ...guestOrder,
            details: mergedOrderDetails,
          });
          const orderIndex = mergedOrders.findIndex((order) => order.id === nextOrder.id);

          if (orderIndex >= 0) {
            mergedOrders[orderIndex] = nextOrder;
          } else {
            mergedOrders.unshift(nextOrder);
          }
        });

        writeOrdersForUser(userId, mergedOrders);
        clearGuestOrders();
      }

      if (checkoutState && hasStoredAccountDetails(checkoutState.details)) {
        const nextCheckoutDetails = normalizeAccountDetails({
          ...checkoutState.details,
          email: checkoutState.details.email.trim() || nextUser.email,
        });
        const nextOrder =
          checkoutState.paymentStatus === "PAID"
            ? upsertOrderForUser(userId, nextCheckoutDetails, checkoutState.quantity, checkoutState.orderId)
            : null;

        writeStoredCheckoutState({
          quantity: checkoutState.quantity,
          details: nextCheckoutDetails,
          orderId: nextOrder?.id || checkoutState.orderId,
          paymentStatus: nextOrder ? "PAID" : checkoutState.paymentStatus,
        });
      }

      window.localStorage.removeItem(ACCOUNT_DETAILS_STORAGE_KEY);

      return nextUser;
    };

    if (!currentUser && (view === "account" || view === "orders")) {
      window.location.replace(createViewHref("auth", view));
      return () => {
        delete document.body.dataset.view;
        cleanupTasks.forEach((task) => task());
      };
    };

    document.body.dataset.auth = currentUser ? "signed-in" : "guest";

    const fillFormFields = (form, details) => {
      Object.entries(details).forEach(([fieldName, fieldValue]) => {
        const field = form.elements.namedItem(fieldName);

        if ((field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) && typeof fieldValue === "string") {
          field.value = fieldValue;
        }
      });
    };

    const readFormDetails = (form) => normalizeAccountDetails(Object.fromEntries(new FormData(form).entries()));

    const formatAccountAddress = (details) =>
      [details.house_flat, details.full_address, details.city, details.state, details.pin_code]
        .map((value) => value.trim())
        .filter(Boolean)
        .join(", ");

    const syncAccountSummary = (details) => {
      if (!accountValueNodes.length) {
        return;
      }

      const displayValues = {
        name: details.name.trim() || "Not added yet",
        email: details.email.trim() || "Not added yet",
        number: details.number.trim() && details.number.trim() !== "+91" ? details.number.trim() : "Not added yet",
        address: formatAccountAddress(details) || "Not added yet",
      };

      accountValueNodes.forEach((node) => {
        const fieldName = node.dataset.accountValue || "";
        const displayValue = displayValues[fieldName] || "Not added yet";

        node.textContent = displayValue;
        node.classList.toggle("is-empty", displayValue === "Not added yet");
      });
    };

    const findInlineCartControl = (button) => {
      let sibling = button.nextElementSibling;

      while (sibling) {
        if (
          sibling instanceof HTMLElement &&
          sibling.matches(".detail-quantity-control[data-cart-quantity-control]")
        ) {
          return sibling;
        }

        sibling = sibling.nextElementSibling;
      }

      return null;
    };

    const setupCartDrawer = () => {
      if (!addToCartButtons.length || !cartShell || !cartDrawer || !cartItem || !cartEmpty || !cartSubtotal || !cartCheckout) {
        return () => {};
      }

      const cartCloseButtons = Array.from(document.querySelectorAll("[data-cart-close]"));
      const cartOpenButtons = Array.from(document.querySelectorAll("[data-open-cart]"));
      const cartActionButtons = Array.from(document.querySelectorAll("[data-cart-action]"));
      const cartQuantityValues = Array.from(document.querySelectorAll("[data-cart-quantity-value]"));
      const cartQuantityBadges = Array.from(document.querySelectorAll("[data-cart-quantity-badge]"));
      const unitPriceLabel = document.querySelector(".detail-price-row .price-stack strong")?.textContent || "₹799";
      const unitPrice = Number.parseInt(unitPriceLabel.replace(/\D/g, ""), 10) || 799;
      const cartEntries = addToCartButtons.map((button, index) => ({
        key: `${view}:${index}`,
        button,
        control: findInlineCartControl(button),
      }));

      let quantity = readStoredCartQuantity();
      let activeEntryKey = readStoredActiveCartEntry();
      let isOpen = false;
      let lastFocusedElement = null;

      const formatPrice = (value) => `₹${new Intl.NumberFormat("en-IN").format(value)}`;
      const getActiveEntry = () => cartEntries.find(({ key }) => key === activeEntryKey) || null;

      const syncCartUi = () => {
        const hasItems = quantity > 0;
        const activeEntry = hasItems ? getActiveEntry() : null;

        cartEntries.forEach(({ key, button, control }) => {
          const isActiveEntry = Boolean(activeEntry && activeEntry.key === key && control);
          button.hidden = isActiveEntry;

          if (control) {
            control.hidden = !isActiveEntry;
          }
        });

        cartItem.hidden = !hasItems;
        cartEmpty.hidden = hasItems;
        cartSubtotal.textContent = formatPrice(unitPrice * quantity);

        cartQuantityValues.forEach((node) => {
          node.textContent = String(quantity);
        });

        cartQuantityBadges.forEach((badge) => {
          badge.hidden = !hasItems;
        });

        if (hasItems) {
          window.localStorage.setItem(CART_QUANTITY_STORAGE_KEY, String(quantity));
        } else {
          window.localStorage.removeItem(CART_QUANTITY_STORAGE_KEY);
          activeEntryKey = "";
        }

        if (activeEntry) {
          writeStoredActiveCartEntry(activeEntry.key);
        } else {
          writeStoredActiveCartEntry("");
        }

        cartCheckout.classList.toggle("is-disabled", !hasItems);
        cartCheckout.setAttribute("aria-disabled", hasItems ? "false" : "true");
        cartCheckout.tabIndex = hasItems ? 0 : -1;
      };

      const setCartOpen = (nextOpen) => {
        if (nextOpen === isOpen) {
          return;
        }

        if (nextOpen) {
          lastFocusedElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        }

        isOpen = nextOpen;
        cartShell.classList.toggle("is-open", isOpen);
        cartShell.setAttribute("aria-hidden", isOpen ? "false" : "true");
        document.body.classList.toggle("is-cart-open", isOpen);

        if (isOpen) {
          cartDrawer.focus();
          return;
        }

        if (lastFocusedElement && lastFocusedElement.isConnected && !lastFocusedElement.hidden) {
          lastFocusedElement.focus();
        } else {
          const activeEntry = getActiveEntry();
          const activeEntryQuantityButton = activeEntry?.control?.querySelector("[data-open-cart]");
          const visibleQuantityButton =
            activeEntryQuantityButton instanceof HTMLElement && !activeEntryQuantityButton.hidden
              ? activeEntryQuantityButton
              : cartOpenButtons.find((button) => !button.hidden);
          const visibleAddButton = addToCartButtons.find((button) => !button.hidden);

          if (visibleQuantityButton) {
            visibleQuantityButton.focus();
          } else if (visibleAddButton) {
            visibleAddButton.focus();
          }
        }
      };

      const handleAddToCart = (clickedButton) => {
        const clickedEntry = cartEntries.find(({ button }) => button === clickedButton);

        if (clickedEntry) {
          activeEntryKey = clickedEntry.key;
        }

        quantity += 1;
        syncCartUi();
        setCartOpen(true);
      };

      const handleQuantityChange = (direction, triggerButton) => {
        const sourceControl = triggerButton.closest("[data-cart-quantity-control]");
        const sourceEntry = cartEntries.find(({ control }) => control === sourceControl);

        if (direction === "increment") {
          quantity += 1;
        } else if (direction === "decrement") {
          quantity = Math.max(0, quantity - 1);
        }

        if (quantity < 1) {
          activeEntryKey = "";
        }

        syncCartUi();

        if (quantity < 1 && !isOpen && sourceEntry?.button) {
          sourceEntry.button.focus();
        }
      };

      const handleDocumentKeydown = (event) => {
        if (event.key === "Escape" && isOpen) {
          setCartOpen(false);
        }
      };

      const handleCheckoutClick = (event) => {
        if (cartCheckout.classList.contains("is-disabled")) {
          event.preventDefault();
        }
      };

      const openHandlers = cartOpenButtons.map((button) => {
        const handler = () => setCartOpen(true);
        button.addEventListener("click", handler);
        return [button, handler];
      });

      const closeHandlers = cartCloseButtons.map((button) => {
        const handler = () => setCartOpen(false);
        button.addEventListener("click", handler);
        return [button, handler];
      });

      const quantityHandlers = cartActionButtons.map((button) => {
        const handler = () => handleQuantityChange(button.dataset.cartAction, button);
        button.addEventListener("click", handler);
        return [button, handler];
      });

      const addHandlers = addToCartButtons.map((button) => {
        const handler = () => handleAddToCart(button);
        button.addEventListener("click", handler);
        return [button, handler];
      });

      document.addEventListener("keydown", handleDocumentKeydown);
      cartCheckout.addEventListener("click", handleCheckoutClick);

      syncCartUi();

      return () => {
        addHandlers.forEach(([button, handler]) => button.removeEventListener("click", handler));
        openHandlers.forEach(([button, handler]) => button.removeEventListener("click", handler));
        closeHandlers.forEach(([button, handler]) => button.removeEventListener("click", handler));
        quantityHandlers.forEach(([button, handler]) => button.removeEventListener("click", handler));
        document.removeEventListener("keydown", handleDocumentKeydown);
        cartCheckout.removeEventListener("click", handleCheckoutClick);
        cartShell.classList.remove("is-open");
        cartShell.setAttribute("aria-hidden", "true");
        document.body.classList.remove("is-cart-open");
      };
    };

    const setupMobileNav = () => {
      if (!mobileNavShell || !mobileNavDrawer || mobileNavOpenButtons.length === 0) {
        return () => {};
      }

      const mobileNavActionNodes = Array.from(
        mobileNavDrawer.querySelectorAll("a[href], button[data-auth-logout]")
      ).filter((node) => !node.hasAttribute("data-mobile-nav-close"));
      let isOpen = false;
      let lastFocusedElement = null;

      const setMobileNavOpen = (nextOpen) => {
        if (nextOpen === isOpen) {
          return;
        }

        if (nextOpen) {
          lastFocusedElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        }

        isOpen = nextOpen;
        mobileNavShell.classList.toggle("is-open", isOpen);
        mobileNavShell.setAttribute("aria-hidden", isOpen ? "false" : "true");
        document.body.classList.toggle("is-mobile-nav-open", isOpen);

        mobileNavOpenButtons.forEach((button) => {
          button.setAttribute("aria-expanded", isOpen ? "true" : "false");
          button.classList.toggle("is-active", isOpen);
        });

        if (isOpen) {
          mobileNavDrawer.focus();
          return;
        }

        if (lastFocusedElement && lastFocusedElement.isConnected && !lastFocusedElement.hidden) {
          lastFocusedElement.focus();
        }
      };

      const handleDocumentKeydown = (event) => {
        if (event.key === "Escape" && isOpen) {
          setMobileNavOpen(false);
        }
      };

      const handleWindowResize = () => {
        if (window.innerWidth > 860 && isOpen) {
          setMobileNavOpen(false);
        }
      };

      const openHandlers = mobileNavOpenButtons.map((button) => {
        const handler = () => setMobileNavOpen(true);
        button.addEventListener("click", handler);
        return [button, handler];
      });

      const closeHandlers = mobileNavCloseButtons.map((button) => {
        const handler = () => setMobileNavOpen(false);
        button.addEventListener("click", handler);
        return [button, handler];
      });

      const actionHandlers = mobileNavActionNodes.map((node) => {
        const handler = () => setMobileNavOpen(false);
        node.addEventListener("click", handler);
        return [node, handler];
      });

      document.addEventListener("keydown", handleDocumentKeydown);
      window.addEventListener("resize", handleWindowResize);

      return () => {
        openHandlers.forEach(([button, handler]) => button.removeEventListener("click", handler));
        closeHandlers.forEach(([button, handler]) => button.removeEventListener("click", handler));
        actionHandlers.forEach(([node, handler]) => node.removeEventListener("click", handler));
        document.removeEventListener("keydown", handleDocumentKeydown);
        window.removeEventListener("resize", handleWindowResize);
        mobileNavShell.classList.remove("is-open");
        mobileNavShell.setAttribute("aria-hidden", "true");
        document.body.classList.remove("is-mobile-nav-open");
        mobileNavOpenButtons.forEach((button) => {
          button.setAttribute("aria-expanded", "false");
          button.classList.remove("is-active");
        });
      };
    };

    const setupAuthUi = () => {
      const activeUser = readCurrentUser();
      const displayName = getUserDisplayName(activeUser);
      const currentViewHref = createViewHref(view === "home" ? "home" : view);
      const loginHref = createViewHref("auth", view === "auth" ? redirectView || "account" : view);

      authGuestLinks.forEach((link) => {
        if (!(link instanceof HTMLAnchorElement)) {
          return;
        }

        link.href = loginHref;
        link.hidden = Boolean(activeUser) || view === "auth";
      });

      authUserMenus.forEach((menu) => {
        if (!(menu instanceof HTMLElement)) {
          return;
        }

        menu.hidden = !activeUser;
        menu.classList.toggle("is-active", Boolean(activeUser && (view === "account" || view === "orders")));
      });

      authSummaryNodes.forEach((node) => {
        node.textContent = activeUser ? displayName : "Account";
      });

      authProfileLinks.forEach((link) => {
        link.classList.toggle("is-active", Boolean(activeUser && view === "account"));
      });

      authOrdersLinks.forEach((link) => {
        link.classList.toggle("is-active", Boolean(activeUser && view === "orders"));
      });

      const logoutHandlers = authLogoutButtons.map((button) => {
        const handleLogout = () => {
          writeSessionUserId("");
          clearGuestIdentityDrafts();
          window.location.href = view === "account" || view === "orders" ? createViewHref("auth") : currentViewHref;
        };

        button.addEventListener("click", handleLogout);
        return [button, handleLogout];
      });

      return () => {
        logoutHandlers.forEach(([button, handleLogout]) => {
          button.removeEventListener("click", handleLogout);
        });
      };
    };

    const setupAuthPage = () => {
      if (!authPage) {
        return () => {};
      }

      const setMode = (nextMode) => {
        authPage.dataset.authMode = nextMode;

        authTabButtons.forEach((button) => {
          const isActive = button.dataset.authTab === nextMode;
          button.classList.toggle("is-active", isActive);
          button.setAttribute("aria-selected", isActive ? "true" : "false");
        });

        if (authLoginForm instanceof HTMLFormElement) {
          authLoginForm.hidden = nextMode !== "login";
        }

        if (authSignupForm instanceof HTMLFormElement) {
          authSignupForm.hidden = nextMode !== "signup";
        }

        if (authPanelKicker) {
          authPanelKicker.textContent = nextMode === "login" ? "Welcome Back" : "Create Account";
        }

        if (authPanelTitle) {
          authPanelTitle.textContent =
            nextMode === "login" ? "Sign in to your quiet care account." : "Create your account and keep every order in your own space.";
        }

        if (authPanelIntro) {
          authPanelIntro.textContent =
            nextMode === "login"
              ? "Pick up your saved profile and your own order history right where you left it."
              : "Save your details once, keep your own order history, and make every next checkout smoother.";
        }

        if (authLoginFeedback) {
          authLoginFeedback.hidden = true;
        }

        if (authSignupFeedback) {
          authSignupFeedback.hidden = true;
        }
      };

      if (currentUser) {
        if (authGuestShell instanceof HTMLElement) {
          authGuestShell.hidden = true;
        }

        if (authSessionShell instanceof HTMLElement) {
          authSessionShell.hidden = false;
        }

        if (authSessionName) {
          authSessionName.textContent = `${getUserDisplayName(currentUser)}, you're signed in.`;
        }

        if (authSessionEmail) {
          authSessionEmail.textContent = currentUser.email;
        }

        return () => {};
      }

      if (authGuestShell instanceof HTMLElement) {
        authGuestShell.hidden = false;
      }

      if (authSessionShell instanceof HTMLElement) {
        authSessionShell.hidden = true;
      }

      setMode("login");

      const tabHandlers = authTabButtons.map((button) => {
        const handleTabClick = () => setMode(button.dataset.authTab === "signup" ? "signup" : "login");
        button.addEventListener("click", handleTabClick);
        return [button, handleTabClick];
      });

      const finalizeAuth = (user) => {
        writeSessionUserId(user.id);
        syncGuestDraftsToUser(user.id);
        const nextView = redirectView || (readStoredCheckoutState() ? "checkout" : "account");
        window.location.href = createViewHref(nextView);
      };

      const handleLoginSubmit = (event) => {
        event.preventDefault();

        if (!(authLoginForm instanceof HTMLFormElement) || !authLoginForm.reportValidity()) {
          return;
        }

        const details = Object.fromEntries(new FormData(authLoginForm).entries());
        const nextUser = authenticateUser(details.email, details.password);

        if (!nextUser) {
          if (authLoginFeedback) {
            authLoginFeedback.hidden = false;
            authLoginFeedback.textContent = "We couldn't match that email and password. Try again.";
          }

          return;
        }

        finalizeAuth(nextUser);
      };

      const handleSignupSubmit = (event) => {
        event.preventDefault();

        if (!(authSignupForm instanceof HTMLFormElement) || !authSignupForm.reportValidity()) {
          return;
        }

        const details = Object.fromEntries(new FormData(authSignupForm).entries());

        if (String(details.password || "") !== String(details.confirm_password || "")) {
          if (authSignupFeedback) {
            authSignupFeedback.hidden = false;
            authSignupFeedback.textContent = "Passwords don't match yet. Please check both fields.";
          }

          return;
        }

        const signupResult = createUserAccount({
          name: details.name,
          email: details.email,
          password: details.password,
        });

        if (signupResult.error || !signupResult.user) {
          if (authSignupFeedback) {
            authSignupFeedback.hidden = false;
            authSignupFeedback.textContent = signupResult.error || "We couldn't create your account yet.";
          }

          return;
        }

        finalizeAuth(signupResult.user);
      };

      authLoginForm?.addEventListener("submit", handleLoginSubmit);
      authSignupForm?.addEventListener("submit", handleSignupSubmit);

      return () => {
        tabHandlers.forEach(([button, handleTabClick]) => {
          button.removeEventListener("click", handleTabClick);
        });
        authLoginForm?.removeEventListener("submit", handleLoginSubmit);
        authSignupForm?.removeEventListener("submit", handleSignupSubmit);
      };
    };

    const setupCheckoutPage = () => {
      if (!checkoutPage || !(checkoutForm instanceof HTMLFormElement) || !checkoutQuantity || !checkoutSubtotalValue || !checkoutTotalValue) {
        return () => {};
      }

      const unitPrice = PRODUCT_UNIT_PRICE;
      const initialQuantity = Math.max(1, readStoredCartQuantity() || 1);
      const preferredAccountDetails = readPreferredAccountDetails();
      const checkoutSubmitButton = checkoutForm.querySelector(".checkout-submit");
      const returnedCashfreeOrderId =
        searchParams.get("cashfree_return") === "1" ? String(searchParams.get("order_id") || "").trim() : "";
      let isSubmitting = false;

      window.localStorage.setItem(CART_QUANTITY_STORAGE_KEY, String(initialQuantity));

      const formatPrice = (value) => `₹${new Intl.NumberFormat("en-IN").format(value)}`;
      const formatOrderStatus = (value) =>
        String(value || "")
          .trim()
          .replace(/_/g, " ")
          .toLowerCase()
          .replace(/\b\w/g, (character) => character.toUpperCase());
      const syncSummary = (quantity) => {
        checkoutQuantity.textContent = String(quantity);
        checkoutSubtotalValue.textContent = formatPrice(unitPrice * quantity);
        checkoutTotalValue.textContent = formatPrice(unitPrice * quantity);
      };
      const setCheckoutFeedback = (message, tone = "info") => {
        if (!checkoutFeedback) {
          return;
        }

        checkoutFeedback.hidden = !message;
        checkoutFeedback.textContent = message;
        checkoutFeedback.dataset.tone = tone;
      };
      const setSubmitState = (isBusy, label = "Proceed to Payment") => {
        if (!(checkoutSubmitButton instanceof HTMLButtonElement)) {
          return;
        }

        checkoutSubmitButton.disabled = isBusy;
        checkoutSubmitButton.classList.toggle("is-processing", isBusy);
        checkoutSubmitButton.textContent = label;
      };
      const delay = (timeout) =>
        new Promise((resolve) => {
          window.setTimeout(resolve, timeout);
        });
      const createCashfreeOrder = async (details, quantity) => {
        const response = await fetch("/api/payments/cashfree/order", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            quantity,
            details,
          }),
        });
        const payload = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(payload.error || "Cashfree couldn't start the payment session.");
        }

        return payload;
      };
      const fetchCashfreeOrder = async (orderId) => {
        const response = await fetch(`/api/payments/cashfree/order/${encodeURIComponent(orderId)}`);
        const payload = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(payload.error || "We couldn't verify the Cashfree order yet.");
        }

        return payload;
      };
      const verifyPaidOrder = async (orderId, { attempts = 6, delayMs = 1600 } = {}) => {
        let latestOrder = null;

        for (let attempt = 0; attempt < attempts; attempt += 1) {
          latestOrder = await fetchCashfreeOrder(orderId);

          if (latestOrder.orderStatus === "PAID") {
            return latestOrder;
          }

          if (latestOrder.orderStatus && latestOrder.orderStatus !== "ACTIVE") {
            return latestOrder;
          }

          if (attempt < attempts - 1) {
            await delay(delayMs);
          }
        }

        return latestOrder;
      };
      const finalizeSuccessfulPayment = (details, orderId) => {
        const checkoutState = readStoredCheckoutState();
        const quantity = checkoutState?.quantity || initialQuantity;
        const normalizedDetails = normalizeAccountDetails(details);
        const activeUser = readCurrentUser();

        if (activeUser) {
          upsertOrderForUser(activeUser.id, normalizedDetails, quantity, orderId);
          window.localStorage.removeItem(ACCOUNT_DETAILS_STORAGE_KEY);
        } else {
          writeStoredGuestAccountDetails(normalizedDetails);
          upsertGuestOrder(normalizedDetails, quantity, orderId);
        }

        writeStoredCheckoutState({
          quantity,
          details: normalizedDetails,
          orderId,
          paymentStatus: "PAID",
        });
        window.localStorage.setItem(CART_QUANTITY_STORAGE_KEY, "0");
        writeStoredActiveCartEntry("");
        window.location.href = activeUser ? createViewHref("orders") : createViewHref("auth", "orders");
      };
      const confirmCompletedPayment = async (orderId, details) => {
        const checkoutState = readStoredCheckoutState();
        const quantity = checkoutState?.quantity || initialQuantity;

        setSubmitState(true, "Confirming Order...");
        setCheckoutFeedback("Confirming your payment with Cashfree...", "info");

        const verifiedOrder = await verifyPaidOrder(orderId);

        writeStoredCheckoutState({
          quantity,
          details,
          orderId,
          paymentStatus: verifiedOrder?.orderStatus || "",
        });

        if (verifiedOrder?.orderStatus === "PAID") {
          setCheckoutFeedback("Payment successful. Your order is being confirmed.", "success");
          finalizeSuccessfulPayment(details, orderId);
          return;
        }

        if (verifiedOrder?.orderStatus === "ACTIVE") {
          setCheckoutFeedback("Payment is still pending or the window was closed. You can try again whenever you're ready.", "warning");
          return;
        }

        setCheckoutFeedback(
          `Payment was not completed. Cashfree returned ${formatOrderStatus(verifiedOrder?.orderStatus || "ACTIVE")}.`,
          "error"
        );
      };

      if (checkoutPhoneInput instanceof HTMLInputElement && !checkoutPhoneInput.value.trim()) {
        checkoutPhoneInput.value = "+91";
      }

      if (hasStoredAccountDetails(preferredAccountDetails)) {
        fillFormFields(checkoutForm, preferredAccountDetails);
      }

      syncSummary(initialQuantity);

      const handleSubmit = async (event) => {
        event.preventDefault();

        if (isSubmitting || !checkoutForm.reportValidity()) {
          return;
        }

        const formData = new FormData(checkoutForm);
        const details = normalizeAccountDetails(Object.fromEntries(formData.entries()));
        const activeUser = readCurrentUser();
        let savedDetails = details;
        isSubmitting = true;
        setSubmitState(true, "Preparing Payment...");
        setCheckoutFeedback("Saving your details before Cashfree opens...", "info");

        try {
          if (activeUser) {
            const updateResult = updateUserDetails(activeUser.id, details);

            if (updateResult.error || !updateResult.user) {
              throw new Error(updateResult.error || "We couldn't save those account details yet.");
            }

            savedDetails = updateResult.user.details;
            window.localStorage.removeItem(ACCOUNT_DETAILS_STORAGE_KEY);
          } else {
            writeStoredGuestAccountDetails(details);
          }

          writeStoredCheckoutState({
            quantity: initialQuantity,
            details: savedDetails,
            orderId: "",
            paymentStatus: "",
          });

          const cashfreeOrder = await createCashfreeOrder(savedDetails, initialQuantity);

          writeStoredCheckoutState({
            quantity: initialQuantity,
            details: savedDetails,
            orderId: cashfreeOrder.orderId,
            paymentStatus: cashfreeOrder.orderStatus || "",
          });

          setSubmitState(true, "Opening Cashfree...");
          setCheckoutFeedback("Opening secure Cashfree checkout...", "info");

          const Cashfree = await loadCashfreeSdk();
          const cashfree = Cashfree({
            mode: cashfreeOrder.environment === "production" ? "production" : "sandbox",
          });
          const checkoutResult = await cashfree.checkout({
            paymentSessionId: cashfreeOrder.paymentSessionId,
            redirectTarget: "_modal",
          });

          if (checkoutResult?.error) {
            throw new Error(checkoutResult.error.message || "Cashfree couldn't complete the checkout.");
          }

          await confirmCompletedPayment(cashfreeOrder.orderId, savedDetails);
        } catch (error) {
          setCheckoutFeedback(error instanceof Error ? error.message : "We couldn't start the Cashfree payment flow.", "error");
        } finally {
          isSubmitting = false;
          setSubmitState(false);
        }
      };

      if (returnedCashfreeOrderId) {
        const storedReturnState = readStoredCheckoutState();
        const returnedDetails =
          storedReturnState?.details && hasStoredAccountDetails(storedReturnState.details)
            ? storedReturnState.details
            : preferredAccountDetails;

        isSubmitting = true;
        void confirmCompletedPayment(returnedCashfreeOrderId, returnedDetails)
          .catch((error) => {
            setCheckoutFeedback(error instanceof Error ? error.message : "We couldn't confirm that Cashfree payment yet.", "error");
          })
          .finally(() => {
            isSubmitting = false;
            setSubmitState(false);
          });
      }

      checkoutForm.addEventListener("submit", handleSubmit);

      return () => {
        checkoutForm.removeEventListener("submit", handleSubmit);
      };
    };

    const setupContactPage = () => {
      if (!contactPage || !(contactForm instanceof HTMLFormElement)) {
        return () => {};
      }

      const savedContactRaw = window.sessionStorage.getItem(CONTACT_FORM_STORAGE_KEY);

      if (contactPhoneInput instanceof HTMLInputElement && !contactPhoneInput.value.trim()) {
        contactPhoneInput.value = "+91";
      }

      if (savedContactRaw) {
        try {
          const savedContact = JSON.parse(savedContactRaw);

          Object.entries(savedContact || {}).forEach(([fieldName, fieldValue]) => {
            const field = contactForm.elements.namedItem(fieldName);

            if ((field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) && typeof fieldValue === "string") {
              field.value = fieldValue;
            }
          });
        } catch (error) {
          void error;
        }
      }

      const handleSubmit = (event) => {
        event.preventDefault();

        if (!contactForm.reportValidity()) {
          return;
        }

        const formData = new FormData(contactForm);
        const details = Object.fromEntries(formData.entries());

        window.sessionStorage.setItem(CONTACT_FORM_STORAGE_KEY, JSON.stringify(details));

        if (contactFeedback) {
          contactFeedback.hidden = false;
          contactFeedback.textContent = "Your query is saved. Connect this form to email or CRM when you're ready.";
        }
      };

      contactForm.addEventListener("submit", handleSubmit);

      return () => {
        contactForm.removeEventListener("submit", handleSubmit);
      };
    };

    const setupAccountPage = () => {
      if (!accountPage || !(accountForm instanceof HTMLFormElement) || !accountShell || !accountDialog) {
        return () => {};
      }

      const initialDetails = readPreferredAccountDetails();
      const accountOpenButtons = Array.from(document.querySelectorAll("[data-account-open]"));
      const accountCloseButtons = Array.from(document.querySelectorAll("[data-account-close]"));
      let isOpen = false;
      let lastFocusedElement = null;

      if (accountPhoneInput instanceof HTMLInputElement && !accountPhoneInput.value.trim()) {
        accountPhoneInput.value = "+91";
      }

      fillFormFields(accountForm, initialDetails);
      syncAccountSummary(initialDetails);

      const resetAccountForm = () => {
        fillFormFields(accountForm, readPreferredAccountDetails());

        if (accountFeedback) {
          accountFeedback.hidden = true;
        }
      };

      const setAccountOpen = (nextOpen) => {
        if (nextOpen === isOpen) {
          return;
        }

        if (nextOpen) {
          lastFocusedElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        }

        isOpen = nextOpen;
        accountShell.classList.toggle("is-open", isOpen);
        accountShell.setAttribute("aria-hidden", isOpen ? "false" : "true");
        document.body.classList.toggle("is-account-open", isOpen);

        if (isOpen) {
          resetAccountForm();
          accountDialog.focus();
          return;
        }

        if (lastFocusedElement && lastFocusedElement.isConnected && !lastFocusedElement.hidden) {
          lastFocusedElement.focus();
        }
      };

      const handleDocumentKeydown = (event) => {
        if (event.key === "Escape" && isOpen) {
          setAccountOpen(false);
        }
      };

      const handleSubmit = (event) => {
        event.preventDefault();

        if (!accountForm.reportValidity()) {
          return;
        }

        const activeUser = readCurrentUser();

        if (!activeUser) {
          window.location.href = createViewHref("auth", "account");
          return;
        }

        const details = readFormDetails(accountForm);
        const checkoutQuantity = Math.max(1, readStoredCartQuantity() || 1);
        const checkoutState = readStoredCheckoutState();
        const updateResult = updateUserDetails(activeUser.id, details);

        if (updateResult.error || !updateResult.user) {
          if (accountFeedback) {
            accountFeedback.hidden = false;
            accountFeedback.textContent = updateResult.error || "We couldn't save your account details yet.";
          }

          return;
        }

        const savedDetails = updateResult.user.details;
        writeStoredCheckoutState({
          quantity: checkoutQuantity,
          details: savedDetails,
          orderId: checkoutState?.orderId || "",
          paymentStatus: checkoutState?.paymentStatus || "",
        });
        syncAccountSummary(savedDetails);

        if (accountFeedback) {
          accountFeedback.hidden = false;
          accountFeedback.textContent = "Account details updated. Checkout will stay prefilled with these changes.";
        }

        setAccountOpen(false);
      };

      const openHandlers = accountOpenButtons.map((button) => {
        const handler = () => setAccountOpen(true);
        button.addEventListener("click", handler);
        return [button, handler];
      });

      const closeHandlers = accountCloseButtons.map((button) => {
        const handler = () => setAccountOpen(false);
        button.addEventListener("click", handler);
        return [button, handler];
      });

      accountForm.addEventListener("submit", handleSubmit);
      document.addEventListener("keydown", handleDocumentKeydown);

      return () => {
        openHandlers.forEach(([button, handler]) => button.removeEventListener("click", handler));
        closeHandlers.forEach(([button, handler]) => button.removeEventListener("click", handler));
        accountForm.removeEventListener("submit", handleSubmit);
        document.removeEventListener("keydown", handleDocumentKeydown);
        accountShell.classList.remove("is-open");
        accountShell.setAttribute("aria-hidden", "true");
        document.body.classList.remove("is-account-open");
      };
    };

    const setupOrdersPage = () => {
      if (!ordersPage || !ordersList || !ordersEmpty) {
        return () => {};
      }

      const formatPrice = (value) => `₹${new Intl.NumberFormat("en-IN").format(value)}`;
      const formatDate = (value) =>
        new Intl.DateTimeFormat("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }).format(new Date(value));

      const renderOrders = () => {
        const activeUser = readCurrentUser();
        const storedOrders = activeUser ? readOrdersForUser(activeUser.id) : [];
        const hasOrders = storedOrders.length > 0;
        const latestOrder = hasOrders ? storedOrders[0] : null;

        ordersEmpty.hidden = hasOrders;
        ordersList.hidden = !hasOrders;

        if (ordersCount) {
          ordersCount.textContent = String(storedOrders.length);
        }

        if (ordersListCount) {
          ordersListCount.textContent = hasOrders
            ? `${storedOrders.length} ${storedOrders.length === 1 ? "order" : "orders"}`
            : "0 orders";
        }

        if (ordersLatestStatus) {
          ordersLatestStatus.textContent = latestOrder ? latestOrder.status : "No orders yet";
        }

        if (ordersLatestDate) {
          ordersLatestDate.textContent = latestOrder
            ? `Placed ${formatDate(latestOrder.placedAt)}`
            : "Add your first order and its status will show up here.";
        }

        if (!hasOrders) {
          ordersList.innerHTML = "";
          return;
        }

        ordersList.innerHTML = storedOrders
          .map((order) => {
            const statusIndex = ORDER_STATUS_STEPS.indexOf(order.status);
            const orderTotal = PRODUCT_UNIT_PRICE * order.quantity;
            const formattedAddress = formatAccountAddress(order.details) || "Address not added yet";
            const nameLabel = order.details.name.trim() || "Name not added yet";
            const emailLabel = order.details.email.trim() || "Email not added yet";
            const phoneLabel =
              order.details.number.trim() && order.details.number.trim() !== "+91" ? order.details.number.trim() : "Phone not added yet";

            return `
              <article class="order-card">
                <div class="order-card-head">
                  <div class="order-product">
                    <img
                      src="${PRODUCT_IMAGE_URL}"
                      alt="${PRODUCT_NAME}"
                      class="order-product-image"
                      loading="lazy"
                      decoding="async"
                    />

                    <div class="order-product-copy">
                      <span class="order-product-kicker">${escapeHtml(PRODUCT_LINE)}</span>
                      <h3>${escapeHtml(PRODUCT_NAME)}</h3>
                      <p>${escapeHtml(PRODUCT_DESCRIPTION)}</p>
                    </div>
                  </div>

                  <div class="order-status-pill">${escapeHtml(order.status)}</div>
                </div>

                <div class="order-meta-grid">
                  <article class="order-meta-item">
                    <small>Order ID</small>
                    <strong>${escapeHtml(order.id)}</strong>
                  </article>

                  <article class="order-meta-item">
                    <small>Placed On</small>
                    <strong>${escapeHtml(formatDate(order.placedAt))}</strong>
                  </article>

                  <article class="order-meta-item">
                    <small>Quantity</small>
                    <strong>${escapeHtml(String(order.quantity))}</strong>
                  </article>

                  <article class="order-meta-item">
                    <small>Total</small>
                    <strong>${escapeHtml(formatPrice(orderTotal))}</strong>
                  </article>
                </div>

                <div class="order-detail-grid">
                  <article class="order-detail-card">
                    <small>Order Details</small>
                    <strong>${escapeHtml(nameLabel)}</strong>
                    <p>${escapeHtml(emailLabel)}</p>
                    <p>${escapeHtml(phoneLabel)}</p>
                    <p>${escapeHtml(formattedAddress)}</p>
                  </article>

                  <article class="order-detail-card order-status-card">
                    <small>Order Status</small>
                    <div class="order-status-track" aria-label="Order status for ${escapeHtml(order.id)}">
                      ${ORDER_STATUS_STEPS.map((stepLabel, index) => {
                        const stateClass =
                          index === statusIndex ? "is-current" : index < statusIndex ? "is-complete" : "is-upcoming";
                        const statusCopy = index === statusIndex ? "Current update" : index < statusIndex ? "Completed" : "Up next";

                        return `
                          <div class="order-status-step ${stateClass}">
                            <span class="order-status-dot"></span>
                            <div class="order-status-copy">
                              <strong>${escapeHtml(stepLabel)}</strong>
                              <p>${escapeHtml(statusCopy)}</p>
                            </div>
                          </div>
                        `;
                      }).join("")}
                    </div>
                  </article>
                </div>
              </article>
            `;
          })
          .join("");
      };

      renderOrders();

      return () => {};
    };

    const setupProductSlider = (sliderRoot) => {
      const slides = Array.from(sliderRoot.querySelectorAll("[data-slider-slide]"));
      const dots = Array.from(sliderRoot.querySelectorAll("[data-slider-dot]"));
      const prevButton = sliderRoot.querySelector("[data-slider-prev]");
      const nextButton = sliderRoot.querySelector("[data-slider-next]");

      if (!slides.length) {
        return () => {};
      }

      let activeIndex = 0;
      let cycleTimer = null;
      let interactionPaused = false;
      let hiddenPaused = document.hidden;
      let sectionPaused = false;

      const clearCycleTimer = () => {
        if (cycleTimer !== null) {
          window.clearTimeout(cycleTimer);
          cycleTimer = null;
        }
      };

      const applyState = () => {
        slides.forEach((slide, index) => {
          const isActive = index === activeIndex;
          slide.classList.toggle("is-active", isActive);
          slide.setAttribute("aria-hidden", isActive ? "false" : "true");
        });

        dots.forEach((dot, index) => {
          const isActive = index === activeIndex;
          dot.classList.toggle("is-active", isActive);
          dot.setAttribute("aria-current", isActive ? "true" : "false");
        });
      };

      const scheduleAdvance = () => {
        clearCycleTimer();

        if (slides.length < 2 || reducedMotion || interactionPaused || hiddenPaused || sectionPaused) {
          return;
        }

        cycleTimer = window.setTimeout(() => {
          activeIndex = (activeIndex + 1) % slides.length;
          applyState();
          scheduleAdvance();
        }, 4200);
      };

      const goTo = (index) => {
        activeIndex = (index + slides.length) % slides.length;
        applyState();
        scheduleAdvance();
      };

      const handlePrev = () => goTo(activeIndex - 1);
      const handleNext = () => goTo(activeIndex + 1);
      const handleVisibilityChange = () => {
        hiddenPaused = document.hidden;
        scheduleAdvance();
      };
      const pause = () => {
        interactionPaused = true;
        scheduleAdvance();
      };
      const resume = () => {
        interactionPaused = false;
        scheduleAdvance();
      };
      const handleFocusOut = (event) => {
        if (sliderRoot.contains(event.relatedTarget)) {
          return;
        }

        resume();
      };

      const dotHandlers = dots.map((dot, index) => {
        const handleDotClick = () => goTo(index);
        dot.addEventListener("click", handleDotClick);
        return handleDotClick;
      });

      prevButton?.addEventListener("click", handlePrev);
      nextButton?.addEventListener("click", handleNext);
      sliderRoot.addEventListener("mouseenter", pause);
      sliderRoot.addEventListener("mouseleave", resume);
      sliderRoot.addEventListener("focusin", pause);
      sliderRoot.addEventListener("focusout", handleFocusOut);
      document.addEventListener("visibilitychange", handleVisibilityChange);

      let sliderObserver = null;

      if ("IntersectionObserver" in window) {
        sliderObserver = new IntersectionObserver(
          (entries) => {
            sectionPaused = !entries.some((entry) => entry.isIntersecting);
            scheduleAdvance();
          },
          {
            threshold: 0.45,
          }
        );

        sliderObserver.observe(sliderRoot);
      }

      applyState();
      scheduleAdvance();

      return () => {
        clearCycleTimer();
        sliderObserver?.disconnect();
        prevButton?.removeEventListener("click", handlePrev);
        nextButton?.removeEventListener("click", handleNext);
        sliderRoot.removeEventListener("mouseenter", pause);
        sliderRoot.removeEventListener("mouseleave", resume);
        sliderRoot.removeEventListener("focusin", pause);
        sliderRoot.removeEventListener("focusout", handleFocusOut);
        document.removeEventListener("visibilitychange", handleVisibilityChange);
        dots.forEach((dot, index) => dot.removeEventListener("click", dotHandlers[index]));
      };
    };

    const setupInfiniteReels = () => {
      if (!reelsTrack) {
        return () => {};
      }

      const originalCards = Array.from(
        reelsTrack.querySelectorAll('.reel-card:not([data-clone="true"])')
      );

      if (!originalCards.length) {
        return () => {};
      }

      originalCards.forEach((card) => {
        const clone = card.cloneNode(true);
        clone.dataset.clone = "true";
        clone.setAttribute("aria-hidden", "true");
        reelsTrack.appendChild(clone);
      });

      const reelVideos = reelsTrack.querySelectorAll(".reel-video");
      reelVideos.forEach(prepareReelVideo);

      let loopWidth = 0;
      let animationFrame = null;
      let lastTime = 0;
      let paused = true;
      let interactionPaused = false;
      let hiddenPaused = document.hidden;
      let sectionPaused = true;

      const measureLoopWidth = () => {
        const firstClone = reelsTrack.querySelector('.reel-card[data-clone="true"]');
        loopWidth = firstClone ? firstClone.offsetLeft - reelsTrack.firstElementChild.offsetLeft : 0;
      };

      const tick = (timestamp) => {
        if (!lastTime) {
          lastTime = timestamp;
        }

        const delta = timestamp - lastTime;
        lastTime = timestamp;

        if (!reducedMotion && !paused && loopWidth > 0) {
          const speed = window.innerWidth <= 720 ? 0.028 : 0.042;
          reelsTrack.scrollLeft += delta * speed;

          if (reelsTrack.scrollLeft >= loopWidth) {
            reelsTrack.scrollLeft -= loopWidth;
          }
        }

        if (!paused) {
          animationFrame = window.requestAnimationFrame(tick);
        } else {
          animationFrame = null;
          lastTime = 0;
        }
      };

      const syncPlaybackState = () => {
        paused = reducedMotion || interactionPaused || hiddenPaused || sectionPaused;

        if (paused) {
          reelVideos.forEach((video) => video.pause());

          if (animationFrame !== null) {
            window.cancelAnimationFrame(animationFrame);
            animationFrame = null;
          }

          lastTime = 0;
          return;
        }

        reelVideos.forEach(playReelVideo);

        if (animationFrame === null) {
          animationFrame = window.requestAnimationFrame(tick);
        }
      };

      const pause = () => {
        interactionPaused = true;
        syncPlaybackState();
      };

      const resume = () => {
        interactionPaused = false;
        syncPlaybackState();
      };

      const handleVisibilityChange = () => {
        hiddenPaused = document.hidden;
        syncPlaybackState();
      };

      measureLoopWidth();

      reelsTrack.addEventListener("mouseenter", pause);
      reelsTrack.addEventListener("mouseleave", resume);
      reelsTrack.addEventListener("focusin", pause);
      reelsTrack.addEventListener("focusout", resume);
      reelsTrack.addEventListener("pointerdown", pause);
      reelsTrack.addEventListener("pointerup", resume);
      reelsTrack.addEventListener("touchstart", pause, { passive: true });
      reelsTrack.addEventListener("touchend", resume, { passive: true });
      window.addEventListener("resize", measureLoopWidth);
      document.addEventListener("visibilitychange", handleVisibilityChange);

      const reelsObserver = new IntersectionObserver(
        (entries) => {
          sectionPaused = !entries.some((entry) => entry.isIntersecting);
          syncPlaybackState();
        },
        {
          threshold: 0.2,
        }
      );

      reelsObserver.observe(reelsTrack.closest("#reels") || reelsTrack);
      syncPlaybackState();

      return () => {
        if (animationFrame !== null) {
          window.cancelAnimationFrame(animationFrame);
        }

        reelsObserver.disconnect();
        window.removeEventListener("resize", measureLoopWidth);
        document.removeEventListener("visibilitychange", handleVisibilityChange);
        reelsTrack.removeEventListener("mouseenter", pause);
        reelsTrack.removeEventListener("mouseleave", resume);
        reelsTrack.removeEventListener("focusin", pause);
        reelsTrack.removeEventListener("focusout", resume);
        reelsTrack.removeEventListener("pointerdown", pause);
        reelsTrack.removeEventListener("pointerup", resume);
        reelsTrack.removeEventListener("touchstart", pause);
        reelsTrack.removeEventListener("touchend", resume);
        reelVideos.forEach((video) => video.pause());
        reelsTrack.querySelectorAll('.reel-card[data-clone="true"]').forEach((clone) => clone.remove());
      };
    };

    const setupTestimonialRotator = () => {
      if (!testimonialsStack || reducedMotion) {
        return () => {};
      }

      const testimonialCards = Array.from(testimonialsStack.querySelectorAll(".quote-card"));

      if (testimonialCards.length < 2) {
        return () => {};
      }

      let activeIndex = 0;
      let cycleTimer = null;
      let transitionTimer = null;
      let hiddenPaused = document.hidden;
      let sectionPaused = true;
      let isAnimating = false;

      const nextIndexFor = (index) => (index + 1) % testimonialCards.length;

      const measureTestimonialsHeight = () => {
        const tallestCard = testimonialCards.reduce((height, card) => Math.max(height, card.offsetHeight), 0);

        if (tallestCard > 0) {
          testimonialsStack.style.height = `${tallestCard + 38}px`;
        }
      };

      const applySettledState = () => {
        testimonialCards.forEach((card, index) => {
          card.classList.remove("is-active", "is-next", "is-entering", "is-leaving");

          if (index === activeIndex) {
            card.classList.add("is-active");
          } else if (index === nextIndexFor(activeIndex)) {
            card.classList.add("is-next");
          }
        });
      };

      const clearCycleTimer = () => {
        if (cycleTimer !== null) {
          window.clearTimeout(cycleTimer);
          cycleTimer = null;
        }
      };

      const clearTransitionTimer = () => {
        if (transitionTimer !== null) {
          window.clearTimeout(transitionTimer);
          transitionTimer = null;
        }
      };

      const scheduleAdvance = () => {
        clearCycleTimer();

        if (hiddenPaused || sectionPaused || isAnimating) {
          return;
        }

        cycleTimer = window.setTimeout(() => {
          const currentIndex = activeIndex;
          const incomingIndex = nextIndexFor(currentIndex);
          const currentCard = testimonialCards[currentIndex];
          const incomingCard = testimonialCards[incomingIndex];

          if (!currentCard || !incomingCard) {
            return;
          }

          isAnimating = true;
          testimonialCards.forEach((card) => {
            card.classList.remove("is-active", "is-next", "is-entering", "is-leaving");
          });

          currentCard.classList.add("is-leaving");
          incomingCard.classList.add("is-entering");
          clearTransitionTimer();

          transitionTimer = window.setTimeout(() => {
            activeIndex = incomingIndex;
            isAnimating = false;
            applySettledState();
            scheduleAdvance();
          }, 560);
        }, 2200);
      };

      const handleVisibilityChange = () => {
        hiddenPaused = document.hidden;
        scheduleAdvance();
      };

      testimonialsStack.classList.add("is-animated");
      applySettledState();
      measureTestimonialsHeight();

      window.addEventListener("load", measureTestimonialsHeight, { once: true });
      window.addEventListener("resize", measureTestimonialsHeight);
      document.addEventListener("visibilitychange", handleVisibilityChange);

      const testimonialsObserver = new IntersectionObserver(
        (entries) => {
          sectionPaused = !entries.some((entry) => entry.isIntersecting);
          scheduleAdvance();
        },
        {
          threshold: 0.35,
        }
      );

      testimonialsObserver.observe(proofSection || testimonialsStack);
      scheduleAdvance();

      return () => {
        clearCycleTimer();
        clearTransitionTimer();
        testimonialsObserver.disconnect();
        window.removeEventListener("resize", measureTestimonialsHeight);
        document.removeEventListener("visibilitychange", handleVisibilityChange);
      };
    };

    const setupMagneticTags = () => {
      if (!magneticTags.length || reducedMotion || !supportsMagneticHover) {
        return () => {};
      }

      const magneticHandlers = magneticTags.map((tag) => {
        const handlePointerMove = (event) => {
          const bounds = tag.getBoundingClientRect();
          const offsetX = event.clientX - bounds.left - bounds.width / 2;
          const offsetY = event.clientY - bounds.top - bounds.height / 2;
          const translateX = Math.max(Math.min(offsetX * 0.24, 16), -16);
          const translateY = Math.max(Math.min(offsetY * 0.28, 10), -10);
          const rotate = Math.max(Math.min(offsetX * 0.04, 4), -4);

          tag.style.setProperty("--magnetic-x", `${translateX}px`);
          tag.style.setProperty("--magnetic-y", `${translateY}px`);
          tag.style.setProperty("--magnetic-rotate", `${rotate}deg`);
        };

        const handlePointerLeave = () => {
          tag.style.setProperty("--magnetic-x", "0px");
          tag.style.setProperty("--magnetic-y", "0px");
          tag.style.setProperty("--magnetic-rotate", "0deg");
        };

        tag.addEventListener("pointermove", handlePointerMove);
        tag.addEventListener("pointerleave", handlePointerLeave);

        return [tag, handlePointerMove, handlePointerLeave];
      });

      return () => {
        magneticHandlers.forEach(([tag, handlePointerMove, handlePointerLeave]) => {
          tag.removeEventListener("pointermove", handlePointerMove);
          tag.removeEventListener("pointerleave", handlePointerLeave);
          tag.style.removeProperty("--magnetic-x");
          tag.style.removeProperty("--magnetic-y");
          tag.style.removeProperty("--magnetic-rotate");
        });
      };
    };

    const setupMagneticPhotos = () => {
      if (!magneticPhotos.length || reducedMotion || !supportsMagneticHover) {
        return () => {};
      }

      const photoHandlers = magneticPhotos.map((photo) => {
        const handlePointerMove = (event) => {
          const bounds = photo.getBoundingClientRect();
          const offsetX = event.clientX - bounds.left - bounds.width / 2;
          const offsetY = event.clientY - bounds.top - bounds.height / 2;
          const translateX = Math.max(Math.min(offsetX * 0.04, 14), -14);
          const translateY = Math.max(Math.min(offsetY * 0.05, 12), -12);
          const rotate = Math.max(Math.min(offsetX * 0.012, 2.4), -2.4);

          photo.style.setProperty("--photo-magnetic-x", `${translateX}px`);
          photo.style.setProperty("--photo-magnetic-y", `${translateY}px`);
          photo.style.setProperty("--photo-magnetic-rotate", `${rotate}deg`);
        };

        const handlePointerLeave = () => {
          photo.style.setProperty("--photo-magnetic-x", "0px");
          photo.style.setProperty("--photo-magnetic-y", "0px");
          photo.style.setProperty("--photo-magnetic-rotate", "0deg");
        };

        photo.addEventListener("pointermove", handlePointerMove);
        photo.addEventListener("pointerleave", handlePointerLeave);

        return [photo, handlePointerMove, handlePointerLeave];
      });

      return () => {
        photoHandlers.forEach(([photo, handlePointerMove, handlePointerLeave]) => {
          photo.removeEventListener("pointermove", handlePointerMove);
          photo.removeEventListener("pointerleave", handlePointerLeave);
          photo.style.removeProperty("--photo-magnetic-x");
          photo.style.removeProperty("--photo-magnetic-y");
          photo.style.removeProperty("--photo-magnetic-rotate");
        });
      };
    };

    const setupMagneticCards = () => {
      if (!magneticCards.length || reducedMotion || !supportsMagneticHover) {
        return () => {};
      }

      const cardHandlers = magneticCards.map((card) => {
        const handlePointerMove = (event) => {
          const bounds = card.getBoundingClientRect();
          const offsetX = event.clientX - bounds.left - bounds.width / 2;
          const offsetY = event.clientY - bounds.top - bounds.height / 2;
          const translateX = Math.max(Math.min(offsetX * 0.06, 14), -14);
          const translateY = Math.max(Math.min(offsetY * 0.08, 10), -10);
          const rotate = Math.max(Math.min(offsetX * 0.012, 1.8), -1.8);

          card.style.setProperty("--card-magnetic-x", `${translateX}px`);
          card.style.setProperty("--card-magnetic-y", `${translateY}px`);
          card.style.setProperty("--card-magnetic-rotate", `${rotate}deg`);
        };

        const handlePointerLeave = () => {
          card.style.setProperty("--card-magnetic-x", "0px");
          card.style.setProperty("--card-magnetic-y", "0px");
          card.style.setProperty("--card-magnetic-rotate", "0deg");
        };

        card.addEventListener("pointermove", handlePointerMove);
        card.addEventListener("pointerleave", handlePointerLeave);

        return [card, handlePointerMove, handlePointerLeave];
      });

      return () => {
        cardHandlers.forEach(([card, handlePointerMove, handlePointerLeave]) => {
          card.removeEventListener("pointermove", handlePointerMove);
          card.removeEventListener("pointerleave", handlePointerLeave);
          card.style.removeProperty("--card-magnetic-x");
          card.style.removeProperty("--card-magnetic-y");
          card.style.removeProperty("--card-magnetic-rotate");
        });
      };
    };

    populateProductPhotoSpirals();

    const authUiCleanup = setupAuthUi();
    const authPageCleanup = setupAuthPage();
    const productSliderCleanups = productSliders.map((sliderRoot) => setupProductSlider(sliderRoot));
    const mobileNavCleanup = setupMobileNav();
    const cartCleanup = setupCartDrawer();
    const checkoutCleanup = setupCheckoutPage();
    const contactCleanup = setupContactPage();
    const accountCleanup = setupAccountPage();
    const ordersCleanup = setupOrdersPage();
    const reelsCleanup = setupInfiniteReels();
    const testimonialsCleanup = setupTestimonialRotator();
    const magneticTagsCleanup = setupMagneticTags();
    const magneticPhotosCleanup = setupMagneticPhotos();
    const magneticCardsCleanup = setupMagneticCards();

    let revealObserver = null;

    if (reducedMotion) {
      revealNodes.forEach((node) => node.classList.add("is-visible"));
    } else {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObserver?.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.14,
          rootMargin: "0px 0px -8% 0px",
        }
      );

      revealNodes.forEach((node) => revealObserver.observe(node));
    }

    return () => {
      delete document.body.dataset.view;
      delete document.body.dataset.auth;

      if (revealObserver) {
        revealObserver.disconnect();
      }

      authPageCleanup();
      authUiCleanup();
      testimonialsCleanup();
      productSliderCleanups.forEach((cleanup) => cleanup());
      mobileNavCleanup();
      cartCleanup();
      checkoutCleanup();
      contactCleanup();
      accountCleanup();
      ordersCleanup();
      reelsCleanup();
      magneticTagsCleanup();
      magneticPhotosCleanup();
      magneticCardsCleanup();
      cleanupTasks.forEach((task) => task());
    };
  }, [view]);

  return <div className="react-site-shell" dangerouslySetInnerHTML={{ __html: pageMarkup }} />;
}

export default App;
