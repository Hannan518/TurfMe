import { Route, Routes } from "react-router-dom";
import SiteLayout from "./components/layout/SiteLayout.jsx";
import DialogHost from "./components/ui/DialogHost.jsx";
import ScrollToTop from "./components/layout/ScrollToTop.jsx";
import HomePage from "./pages/HomePage.jsx";
import VenuesPage from "./pages/VenuesPage.jsx";
import ContactPage from "./pages/ContactPage.jsx";
import PartnerPage from "./pages/PartnerPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";

import AccountPage from "./pages/AccountPage.jsx";
import BookingPage from "./pages/BookingPage.jsx";
export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<HomePage />} />
          <Route path="account" element={<AccountPage />} />
          <Route path="book/:slug" element={<BookingPage />} />
          <Route path="venues" element={<VenuesPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="partner" element={<PartnerPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
      <DialogHost />
    </>
  );
}
