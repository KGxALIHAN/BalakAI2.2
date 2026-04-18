import { Layout } from "antd";
import { Outlet } from "react-router-dom";
import Header from "./Header";
import Sidebar from "./Sidebar";

const { Content } = Layout;

const MainLayout = () => (
  <Layout className="min-h-screen bg-[#F5F6F8]">
    <Sidebar />
    <Layout className="min-w-0 bg-transparent">
      <Header />
      <Content className="min-h-screen overflow-auto bg-[radial-gradient(circle_at_top_right,_rgba(255,255,255,0.98),_rgba(245,246,248,0.96)_45%,_rgba(236,239,243,0.88)_100%)] px-6 py-6 xl:px-8">
        <Outlet />
      </Content>
    </Layout>
  </Layout>
);

export default MainLayout;
