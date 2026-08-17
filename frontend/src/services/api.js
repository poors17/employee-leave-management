import axios from "axios";

const API = axios.create({

  baseURL:
    "https://employee-leave-management-api-nmr1.onrender.com",

  headers: {
    "Content-Type":
      "application/json"
  }

});


// =====================================================
// ADD TOKEN
// =====================================================

API.interceptors.request.use(
  config => {

    const token =
      localStorage.getItem(
        "token"
      );

    if (token) {

      config.headers.Authorization =
        `Bearer ${token}`;

    }

    return config;

  },

  error =>
    Promise.reject(error)
);


export default API;