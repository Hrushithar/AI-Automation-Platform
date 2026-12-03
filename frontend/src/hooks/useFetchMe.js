import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { fetchMeApi } from "@/features/auth";
import { clearUser, setAuthError, setUser } from "@/redux/userSlice";

const useFetchMe = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    let active = true;

    const fetchCurrentUser = async () => {
      try {
        const user = await fetchMeApi();
        if (active) dispatch(setUser(user));
      } catch (error) {
        if (!active) return;

        if (error.response?.status === 401) {
          dispatch(clearUser());
          return;
        }

        dispatch(
          setAuthError(
            error.response?.data?.message ||
              error.message ||
              "Unable to load your account.",
          ),
        );
      }
    };

    fetchCurrentUser();

    return () => {
      active = false;
    };
  }, [dispatch]);
};

export default useFetchMe;
