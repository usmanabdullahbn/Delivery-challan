import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import DCList from "./pages/DCList";
import CreateDC from "./pages/CreateDC";
import EditDC from "./pages/EditDC";
import Customers from "./pages/Customers";
import Products from "./pages/Products";
import Stock from "./pages/Stock";
import StockActivity from "./pages/StockActivity";
import Vendors from "./pages/Vendors";
import Purchases from "./pages/Purchases";
import CreatePurchase from "./pages/CreatePurchase";
import EditPurchase from "./pages/EditPurchase";

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/challans" element={<DCList />} />
        <Route path="/challans/new" element={<CreateDC />} />
        <Route path="/challans/edit/:id" element={<EditDC />} />
        <Route path="/customers" element={<Customers />} />
        <Route path="/products" element={<Products />} />
        <Route path="/stock" element={<Stock />} />
        <Route path="/stock/activity/:productId" element={<StockActivity />} />
        <Route path="/vendors" element={<Vendors />} />
        <Route path="/purchases" element={<Purchases />} />
        <Route path="/purchases/new" element={<CreatePurchase />} />
        <Route path="/purchases/edit/:id" element={<EditPurchase />} />
      </Routes>
    </Layout>
  );
}
