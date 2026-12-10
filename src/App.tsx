import { Route, Routes } from 'react-router-dom';
import CatalogPage from './components/catalog/CatalogPage';
import JobsPage from './components/jobs/JobsPage';
import Header from './components/shared/Header';
import ProductPage from './components/products/ProductPage';
import './experience.css';

export default function App() {
  return (
    <div className="app-shell">
      <Header />
      <Routes>
        <Route path="/" element={<CatalogPage />} />
        <Route path="/products/:assetId" element={<ProductPage />} />
        <Route path="/jobs" element={<JobsPage />} />
        <Route path="*" element={<CatalogPage />} />
      </Routes>
    </div>
  );
}
