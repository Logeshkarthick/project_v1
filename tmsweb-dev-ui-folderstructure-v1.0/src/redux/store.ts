"use client";

import { combineReducers, configureStore, AnyAction } from "@reduxjs/toolkit";
import { persistStore, persistReducer, createTransform } from "redux-persist";
import { ENV } from "@/config/env";
import createWebStorage from "redux-persist/lib/storage/createWebStorage";
import CryptoJS from "crypto-js";
import type { Reducer } from "redux";
import authReducer from "./Features/auth/authSlice";
import datagridReducer from "./Features/datagrid/datagridSlice";
import sidebarReducer from "./Features/sidebar/sidebarSlice";
import taskReducer from "./Features/tasks/taskSlice";

const secretKey: string = ENV.SESSION_SECRET_KEY || "s3c61s";

const encryptTransform = createTransform(
  (inboundState: unknown): string => {
    const stringifiedState = JSON.stringify(inboundState);
    return CryptoJS.AES.encrypt(stringifiedState, secretKey).toString();
  },
  (outboundState: string): unknown => {
    try {
      if (typeof outboundState !== "string") return outboundState;

      const bytes = CryptoJS.AES.decrypt(outboundState, secretKey);
      const decryptedState = bytes.toString(CryptoJS.enc.Utf8);

      return decryptedState ? JSON.parse(decryptedState) : undefined;
    } catch (err) {
      console.error("Decryption error:", err);
      return undefined;
    }
  }
);

const createNoopStorage = () => ({
  getItem: () => Promise.resolve(null),
  setItem: (_key: string, value: unknown) => Promise.resolve(value),
  removeItem: () => Promise.resolve(),
});

const localStoragePersist =
  typeof window !== "undefined"
    ? createWebStorage("local")
    : createNoopStorage();

const sessionStoragePersist =
  typeof window !== "undefined"
    ? createWebStorage("session")
    : createNoopStorage();

const sessionPersistConfig = {
  key: "sessionpersist",
  storage: sessionStoragePersist,
  transforms: [encryptTransform],
  whitelist: ["auth"],
};

const localPersistConfig = {
  key: "localpersist",
  storage: localStoragePersist,
  transforms: [encryptTransform],
  whitelist: ["datagrid"],
};

const combinedReducer = combineReducers({
  // auth: persistReducer(authPersistConfig, authReducer),
  datagrid: persistReducer(localPersistConfig, datagridReducer),
  auth: persistReducer(sessionPersistConfig, authReducer),
  sidebar: persistReducer(localPersistConfig, sidebarReducer),
  task: persistReducer(localPersistConfig, taskReducer),

});

const rootReducer: Reducer<ReturnType<typeof combinedReducer>, AnyAction> = (
  state,
  action
) => {
  if (action.type === "LOGOUT") {
    state = undefined;
  }
  return combinedReducer(state, action);
};

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          "persist/PERSIST",
          "persist/REHYDRATE",
          "persist/PURGE",
        ],
      },
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
