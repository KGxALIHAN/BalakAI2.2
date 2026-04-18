import { ConfigProvider } from "antd";
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "antd/dist/reset.css";
import "leaflet/dist/leaflet.css";
import "react-leaflet-cluster/dist/assets/MarkerCluster.css";
import "react-leaflet-cluster/dist/assets/MarkerCluster.Default.css";
import "./index.css";
import { DataProvider } from "./contexts/DataContext";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#0B1F3A",
          colorInfo: "#0B1F3A",
          colorSuccess: "#43A047",
          colorWarning: "#FB8C00",
          colorError: "#E53935",
          borderRadius: 18,
          fontFamily: '"Segoe UI", "SF Pro Display", sans-serif',
        },
        components: {
          Button: {
            primaryShadow: "none",
            defaultShadow: "none",
          },
          Card: {
            boxShadowTertiary: "0 18px 40px rgba(11, 31, 58, 0.08)",
          },
          Select: {
            optionSelectedBg: "#EEF1F5",
          },
        },
      }}
    >
      <BrowserRouter>
        <DataProvider>
          <App />
        </DataProvider>
      </BrowserRouter>
    </ConfigProvider>
  </React.StrictMode>,
);
