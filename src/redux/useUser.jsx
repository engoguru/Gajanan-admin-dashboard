import { useSelector, useDispatch } from "react-redux";
import {
  setUser,
  clearUser,
  setLoading,
  setError,
  updateAccessibleRegisterAs,
} from "./userSlice";

// Select current user
export const useCurrentUser = () =>
  useSelector((state) => state.user.currentUser);

export const useUserToken = () =>
  useSelector((state) => state.user.token);

export const useUserLoading = () =>
  useSelector((state) => state.user.loading);

export const useUserError = () =>
  useSelector((state) => state.user.error);

export const useUserActions = () => {
  const dispatch = useDispatch();
  return {
    setUser: (user, token) => dispatch(setUser({ user, token })),
    clearUser: () => dispatch(clearUser()),
    setLoading: (loading) => dispatch(setLoading(loading)),
    setError: (err) => dispatch(setError(err)),
    updateAccessibleRegisterAs: (roles) =>
      dispatch(updateAccessibleRegisterAs(roles)),
  };
};
