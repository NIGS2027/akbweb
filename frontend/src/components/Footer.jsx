import React from 'react'
import { FaPlane, FaInstagram, FaWhatsapp } from "react-icons/fa";
import { NavLink, Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-gradient-to-r from-gray-900 to-gray-800 text-gray-300 py-10 px-5">
      <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-6">
        {/* <!-- Logo + About --> */}
        <div>
          <h2 className="text-white font-bold text-lg flex items-center gap-2">
            ✈️ AKB Travels
          </h2>
          <p className="text-sm mt-2">Your trusted partner for seamless travel experiences worldwide.</p>
        </div>

        {/* <!-- Contact --> */}
        <div>
          <h3 className="text-white font-semibold mb-2">Contact Us</h3>
          <p className="text-sm">Idgah road near tahsil shop no. 3, Sikar(Raj.)</p>
          <p className="text-sm mt-1">📞 +91 12345 67890</p>
        </div>

        {/* <!-- Social --> */}
        <div>
          <h3 className="text-white font-semibold mb-2">Follow Us</h3>
          <div className="flex gap-3">
            <a href="#" className="bg-gray-700 p-2 rounded-full hover:bg-indigo-500"><FaInstagram /></a>
            <a href="#" className="bg-gray-700 p-2 rounded-full hover:bg-green-500"><FaWhatsapp /></a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;