import { Mail, Tag, Truck, RefreshCw, Star, CreditCard } from "lucide-react";

const Footer = () => {
  return (
    <footer className="font-sans">
      <div className="bg-beauty-pink py-12 px-6">
        <div className="container mx-auto text-center">
          <h3 className="text-xl md:text-2xl font-medium text-beauty-dark mb-2 tracking-wide">
            GET UPDATES ON NEW PRODUCTS
          </h3>
          <p className="text-beauty-gray text-sm mb-8 tracking-widest uppercase">
            Launches and Exclusive Promotions
          </p>

          <div className="max-w-md mx-auto flex flex-col md:flex-row gap-4 items-center">
            <div className="relative w-full">
              <Mail className="absolute left-0 top-3 w-5 h-5 text-gray-400" />
              <input
                type="email"
                placeholder="Email Address"
                className="w-full bg-transparent border-b border-gray-400 py-3 pl-8 focus:outline-none focus:border-beauty-pinkDark transition placeholder-gray-400 text-beauty-dark"
              />
            </div>
            <button className="bg-white text-beauty-dark px-8 py-3 text-sm font-bold tracking-widest hover:bg-beauty-pinkDark hover:text-white transition uppercase shadow-sm whitespace-nowrap">
              Sign Up
            </button>
          </div>
        </div>
      </div>

      <div className="bg-[#18212F] text-white py-10 border-b border-gray-700">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 text-center md:text-left">
            <div className="flex flex-col md:flex-row items-center gap-4 justify-center md:justify-start">
              <Tag className="w-8 h-8 text-gray-300" />
              <div>
                <h4 className="font-bold text-sm tracking-wide">
                  ALL MAJOR BRANDS
                </h4>
                <p className="text-xs text-gray-400">Up to 50% OFF</p>
              </div>
            </div>

            <div className="flex flex-col md:flex-row items-center gap-4 justify-center md:justify-start">
              <Truck className="w-8 h-8 text-gray-300" />
              <div>
                <h4 className="font-bold text-sm tracking-wide">NO MINIMUM</h4>
                <p className="text-xs text-gray-400">
                  Free Shipping over Rp 200rb
                </p>
              </div>
            </div>

            <div className="flex flex-col md:flex-row items-center gap-4 justify-center md:justify-start">
              <RefreshCw className="w-8 h-8 text-gray-300" />
              <div>
                <h4 className="font-bold text-sm tracking-wide">HASSLE-FREE</h4>
                <p className="text-xs text-gray-400">30-day returns policy</p>
              </div>
            </div>

            <div className="flex flex-col md:flex-row items-center gap-4 justify-center md:justify-start">
              <Star className="w-8 h-8 text-gray-300" />
              <div>
                <h4 className="font-bold text-sm tracking-wide">
                  5-STAR RATED
                </h4>
                <p className="text-xs text-gray-400">Customer Service</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-beauty-dark text-white pt-16 pb-8">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
            <div>
              <h4 className="text-sm font-bold mb-6 tracking-widest uppercase text-gray-200">
                Popular Categories
              </h4>
              <ul className="space-y-3 text-sm text-gray-400">
                <li>
                  <a href="#" className="hover:text-beauty-pink transition">
                    Skincare Sets
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-beauty-pink transition">
                    Organic Face Masks
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-beauty-pink transition">
                    Vegan Makeup
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-beauty-pink transition">
                    Hair Treatment
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-beauty-pink transition">
                    Body Glow
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-bold mb-6 tracking-widest uppercase text-gray-200">
                Help Center
              </h4>
              <ul className="space-y-3 text-sm text-gray-400">
                <li>
                  <a href="#" className="hover:text-beauty-pink transition">
                    Track Order
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-beauty-pink transition">
                    Returns & Exchanges
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-beauty-pink transition">
                    Shipping Info
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-beauty-pink transition">
                    FAQs
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-beauty-pink transition">
                    Contact Us
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-bold mb-6 tracking-widest uppercase text-gray-200">
                About Lumina
              </h4>
              <ul className="space-y-3 text-sm text-gray-400">
                <li>
                  <a href="#" className="hover:text-beauty-pink transition">
                    Our Story
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-beauty-pink transition">
                    Sustainability
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-beauty-pink transition">
                    Careers
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-beauty-pink transition">
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-beauty-pink transition">
                    Terms of Service
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-bold mb-6 tracking-widest uppercase text-gray-200">
                We Stand By Our Quality
              </h4>
              <p className="text-sm text-gray-400 leading-relaxed mb-6">
                We guarantee the authenticity of all our products. If you’re not
                satisfied with your purchase, simply return it within 30 days
                for a full refund. Beauty should always feel safe and
                comfortable.
              </p>
              <div className="flex gap-2">
                <div className="bg-white/10 px-2 py-1 rounded text-xs text-gray-300 font-mono">
                  VISA
                </div>
                <div className="bg-white/10 px-2 py-1 rounded text-xs text-gray-300 font-mono">
                  Mastercard
                </div>
                <div className="bg-white/10 px-2 py-1 rounded text-xs text-gray-300 font-mono">
                  BCA
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-gray-500">
            <p>&copy; 2025 Lumina Beauty Store. All rights reserved.</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
