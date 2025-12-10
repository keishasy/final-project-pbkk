import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

import banner1 from "../assets/hero/innisfree.jpeg";
import banner2 from "../assets/hero/drjart.jpeg";
import banner3 from "../assets/hero/innisfree orange.jpeg";
import banner4_1 from "../assets/hero/rhode1.jpeg";
import banner4_2 from "../assets/hero/rhode2.jpeg";
import banner5 from "../assets/hero/laneige.jpeg";

const slides = [
  {
    id: 1,
    badge: "Best Seller",
    title: "Brighten Your Glow with Jeju Cherry Blossom",
    desc: "Moisture-boosting jelly cream for soft, radiant, and naturally glowing skin.",
    price: "Rp 129.000",
    oldPrice: "Rp 189.000",
    image: banner1,
    bgColor: "from-beauty-pink to-[#FFF0F5]",
  },
  {
    id: 2,
    badge: "Best Serum",
    title: "Soothing Repair for Sensitive Skin",
    desc: "A gentle formula that calms redness, strengthens the skin barrier, and keeps your skin healthy all day.",
    price: "Rp 159.000",
    oldPrice: "Rp 210.000",
    image: banner2,
    bgColor: "from-[#F1F8E9] to-[#D9EAD3]",
  },
  {
    id: 3,
    badge: "Best Facial Wash",
    title: "Radiant Skin Starts Here",
    desc: "A soft mousse cleanser that brightens, smooths, and purifies your pores for a naturally glowing finish.",
    price: "Rp 99.000",
    oldPrice: "Rp 145.000",
    image: banner3,
    bgColor: "from-[#FEF3C7] to-[#FCE5CD]",
  },
  {
    id: 4,
    badge: "Hailey's Pick",
    title: "Natural Glow\nMakeup Kit",
    desc: "A minimalist makeup for the perfect no-makeup makeup look. Vegan & cruelty-free.",
    price: "Rp 299.000",
    oldPrice: "Rp 450.000",
    image: banner4_1,
    image2: banner4_2,
    bgColor: "from-[#FFE4E6] to-[#FFF1F2]",
  },
  {
    id: 5,
    badge: "Special price",
    title: "Deep Hydration for Plump Skin",
    desc: "A premium moisturizer powered by Blue Hyaluronic Acid for long-lasting hydration and a healthy glow.",
    price: "Rp 129.000",
    oldPrice: "Rp 189.000",
    image: banner5,
    bgColor: "from-[#E0F2FE] to-[#F0F9FF]",
  },
];

const Hero = () => {
  const [current, setCurrent] = useState(0);
  const navigate = useNavigate();

  const prevSlide = () => {
    setCurrent(current === 0 ? slides.length - 1 : current - 1);
  };

  const nextSlide = () => {
    setCurrent(current === slides.length - 1 ? 0 : current + 1);
  };

  const goToSlide = (index) => {
    setCurrent(index);
  };

  const handleShopNow = () => {
    navigate("/shop");
  };

  return (
    <header className="container mx-auto px-6 mt-6 md:mt-10 relative group">
      <div className="overflow-hidden rounded-[2.5rem] shadow-sm relative h-[500px] md:h-[600px]">
        <div
          className="flex transition-transform ease-out duration-700 h-full"
          style={{ transform: `translateX(-${current * 100}%)` }}
        >
          {slides.map((slide) => (
            <div
              key={slide.id}
              className={`min-w-full h-full bg-gradient-to-r ${slide.bgColor} p-8 md:p-16 flex flex-col-reverse md:flex-row items-center justify-between relative`}
            >
              <div className="md:w-1/2 z-10 mt-8 md:mt-0 space-y-6 text-center md:text-left">
                <div className="inline-block px-4 py-1.5 bg-white text-beauty-pinkDark text-xs font-bold uppercase tracking-wider rounded-full shadow-sm mb-2">
                  {slide.badge}
                </div>
                <h1 className="text-4xl md:text-6xl font-bold leading-[1.1] text-beauty-dark whitespace-pre-line">
                  {slide.title}
                </h1>
                <p className="text-beauty-gray text-lg max-w-md mx-auto md:mx-0 leading-relaxed whitespace-pre-line">
                  {slide.desc}
                </p>
                <div className="flex items-center justify-center md:justify-start gap-2">
                  <span className="text-3xl font-bold text-beauty-pinkDark">
                    {slide.price}
                  </span>
                  <span className="text-xl text-gray-400 line-through">
                    {slide.oldPrice}
                  </span>
                </div>
                <div className="flex gap-4 pt-4 justify-center md:justify-start">
                  <button
                    onClick={handleShopNow}
                    className="bg-beauty-dark text-white px-8 py-3.5 rounded-full font-semibold hover:shadow-lg hover:scale-105 transition duration-300"
                  >
                    Shop Now
                  </button>
                </div>
              </div>

              <div className="md:w-1/2 flex justify-center relative h-1/2 md:h-full items-center">
                <div className="absolute w-64 h-64 md:w-96 md:h-96 bg-white/60 rounded-full blur-3xl -z-10"></div>

                {slide.image2 ? (
                  <div className="relative w-full h-full flex items-center justify-center">
                    <img
                      src={slide.image}
                      alt={slide.title}
                      className="w-48 md:w-[340px] h-auto object-cover rounded-xl drop-shadow-2xl z-0 
                                 translate-y-4 md:translate-y-1 mr-[-40px] md:mr-[-60px]"
                    />
                    <img
                      src={slide.image2}
                      alt={slide.title}
                      className="w-44 md:w-[300px] h-auto object-cover rounded-xl drop-shadow-2xl z-10 
                                 translate-y-10 md:translate-y-20"
                    />
                  </div>
                ) : (
                  <img
                    src={slide.image}
                    alt={slide.title}
                    className="relative z-10 w-56 md:w-[28rem] drop-shadow-2xl hover:scale-105 transition duration-700 ease-in-out object-contain"
                  />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={prevSlide}
        className="absolute top-1/2 -translate-y-1/2 left-4 z-20 bg-white/80 hover:bg-white p-3 rounded-full shadow-md text-beauty-dark opacity-0 group-hover:opacity-100 transition-all duration-300 hidden md:block"
      >
        <ChevronLeft size={24} />
      </button>

      <button
        onClick={nextSlide}
        className="absolute top-1/2 -translate-y-1/2 right-4 z-20 bg-white/80 hover:bg-white p-3 rounded-full shadow-md text-beauty-dark opacity-0 group-hover:opacity-100 transition-all duration-300 hidden md:block"
      >
        <ChevronRight size={24} />
      </button>

      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex gap-2 z-20">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`h-2 rounded-full transition-all duration-300 ${
              current === index
                ? "w-8 bg-beauty-pinkDark"
                : "w-2 bg-gray-300 hover:bg-beauty-pinkDark/50"
            }`}
          />
        ))}
      </div>
    </header>
  );
};

export default Hero;
