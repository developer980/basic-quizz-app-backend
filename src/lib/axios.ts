import axios from "axios";

const domain =
  process.env.NODE_ENV === "production"
    ? "https://theqmed.com/"
    : "http://localhost:3000/";

export function getAxiosInstance(route: string | undefined) {
  return axios.create({
    baseURL: domain + route,
    headers: {
      "Content-Type": "application/json",
    },
  });
}

export function getAxiosFileInstance(route: string | undefined) {
  return axios.create({
    baseURL: domain + route,
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
}
