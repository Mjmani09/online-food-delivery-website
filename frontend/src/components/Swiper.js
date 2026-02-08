import React, { useEffect, useRef } from 'react';

const Swiper = () => {
  const swiperRef = useRef(null);
  const swiperInstance = useRef(null);

  useEffect(() => {
    // Dynamically load Swiper
    const loadSwiper = async () => {
      if (window.Swiper && !swiperInstance.current) {
        swiperInstance.current = new window.Swiper('.mySwiper', {
          slidesPerView: 1,
          spaceBetween: 30,
          loop: false,
          navigation: {
            nextEl: '.swiper-button-next-custom',
            prevEl: '.swiper-button-prev-custom',
          },
        });
      }
    };

    // Check if Swiper is already loaded
    if (window.Swiper) {
      loadSwiper();
    } else {
      // Load Swiper script
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/swiper@12/swiper-bundle.min.js';
      script.onload = loadSwiper;
      document.body.appendChild(script);
    }

    return () => {
      if (swiperInstance.current) {
        swiperInstance.current.destroy();
        swiperInstance.current = null;
      }
    };
  }, []);

  return (
    <div className="swiper mySwiper" ref={swiperRef}>
      <div className="swiper-wrapper mt-4">
        <div className="swiper-slide">
          <div className="flex gap-2">
            <div className="profile">
              <img src="/images/profilemj.jpeg" alt="Manish Marutagi" />
            </div>
            <div>
              <h4>Manish Marutagi</h4>
              <div className="mt-half">
                <i className="fa-solid fa-star"></i>
                <i className="fa-solid fa-star"></i>
                <i className="fa-solid fa-star"></i>
                <i className="fa-solid fa-star"></i>
              </div>
            </div>
          </div>
          <p className="para">
            Turning hunger into happiness, one delicious bite at a time. We bring freshly
            prepared meals straight to your doorstep with care, speed, and unbeatable taste
            you'll love every day.
          </p>
        </div>
        <div className="swiper-slide">
          <div className="flex gap-2">
            <div className="profile">
              <img src="/images/profile2.jpeg" alt="Sophia Andersion" />
            </div>
            <div>
              <h4>Sophia Andersion</h4>
              <div className="mt-half">
                <i className="fa-solid fa-star"></i>
                <i className="fa-solid fa-star"></i>
                <i className="fa-solid fa-star"></i>
                <i className="fa-solid fa-star"></i>
              </div>
            </div>
          </div>
          <p className="para">
            Good food brings people together. That's why we focus on quality ingredients,
            perfect flavors, and quick delivery to make every meal a joyful experience.
          </p>
        </div>
        <div className="swiper-slide">
          <div className="flex gap-2">
            <div className="profile">
              <img src="/images/profile3.jpeg" alt="Olivia saith" />
            </div>
            <div>
              <h4>Olivia saith</h4>
              <div className="mt-half">
                <i className="fa-solid fa-star"></i>
                <i className="fa-solid fa-star"></i>
                <i className="fa-solid fa-star"></i>
                <i className="fa-solid fa-star"></i>
              </div>
            </div>
          </div>
          <p className="para">
            Craving something delicious? We make ordering easy and delivery fast, so you can
            enjoy your favorite meals anytime, anywhere without the wait.
          </p>
        </div>
      </div>
      <div className="flex-between">
        <a href="#" className="arroe swiper-button-prev-custom">
          <i className="fa-solid fa-arrow-left"></i>
        </a>
        <a href="#" className="arroe swiper-button-next-custom">
          <i className="fa-solid fa-arrow-right"></i>
        </a>
      </div>
    </div>
  );
};

export default Swiper;
