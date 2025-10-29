import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { persistStore, persistReducer, FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import authReducer from './slices/authSlice';
import companyReducer from './slices/companySlice';
import brandReducer from './slices/brandSlice';
import userReducer from './slices/userSlice';
import companyWebsiteReducer from './slices/companyWebsiteSlice';
import companyDocumentReducer from './slices/companyDocumentSlice';
import vehicleTypeReducer from './slices/vehicleTypeSlice';
import supplyConfigReducer from './slices/supplyConfigSlice';
import transportVehicleReducer from './slices/transportVehicleSlice';
import transportDriverReducer from './slices/transportDriverSlice';
import transportPricingReducer from './slices/transportPricingSlice';
import inventoryAvailabilityReducer from './slices/inventoryAvailabilitySlice';
import driverAvailabilityReducer from './slices/driverAvailabilitySlice';

const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['auth'], // Only persist auth state
};

const rootReducer = combineReducers({
  auth: authReducer,
  company: companyReducer,
  brand: brandReducer,
  user: userReducer,
  companyWebsite: companyWebsiteReducer,
  companyDocument: companyDocumentReducer,
  vehicleType: vehicleTypeReducer,
  supplyConfig: supplyConfigReducer,
  transportVehicle: transportVehicleReducer,
  transportDriver: transportDriverReducer,
  transportPricing: transportPricingReducer,
  inventoryAvailability: inventoryAvailabilityReducer,
  driverAvailability: driverAvailabilityReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
