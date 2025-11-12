import { configureStore } from "@reduxjs/toolkit";
import userReducer from "../redux/user/UserSlice";
import jobSeekerProfileReducer from '../redux/JobseekerProfiles/JobseekerProfileSlice';
import employerProfileReducer from "../redux/companyProfiles/EmployerProfileSlice";
import collegeProfileReducer from "../redux/collegeProfiles/CollegeProfileSlice";
import agencyProfileReducer from "../redux/agencyProfiles/AgencyProfileSlice";
import notificationReducer from "../redux/notification/NotificationSlice";

const store = configureStore({
    reducer: {
        user: userReducer,
        jobSeekerProfile: jobSeekerProfileReducer,
        employerProfile: employerProfileReducer,
        collegeProfile: collegeProfileReducer,
        agencyProfile: agencyProfileReducer,
        notification: notificationReducer,
    }
})

export default store