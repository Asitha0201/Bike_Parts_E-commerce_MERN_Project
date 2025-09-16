import React from "react";
// import image from "/images/bike-about.jpg"; // Adjust the path as necessary

const AboutUs = () => {
  return (
    <div className="flex flex-col items-center justify-center h-screen p-8 bg-gray-100 md:flex-row">
      <div
        className="w-full h-40 bg-top bg-no-repeat bg-cover rounded-lg shadow-lg md:w-1/2 md:h-full"
        style={{ backgroundImage: "url(/images/bike-about.jpg)" }} // Use a bike-related image
      />
      <div className="mt-8 md:w-1/2 md:mt-0 md:pl-16">
        <h2 className="mb-6 text-5xl font-bold text-indigo-600">About Us</h2>
        <p className="mb-4 text-lg text-gray-700">
          Welcome to SL BIKE PARTS, your trusted online destination for genuine
          bike spare parts and accessories. We are passionate about helping riders
          keep their bikes in top condition with quality products and expert
          advice.
        </p>
        <p className="mb-4 text-lg text-gray-700">
          Our mission is to provide a wide range of certified bike parts for all
          major brands, ensuring reliability, safety, and performance for every
          customer. We carefully select our inventory to meet the highest
          standards.
        </p>
        <p className="mb-4 text-lg text-gray-700">
          Our experienced team is always ready to assist you in finding the right
          parts and offering installation tips. Enjoy fast delivery, secure
          shopping, and dedicated support with SL BIKE PARTS.
        </p>
      </div>
    </div>
  );
};

export default AboutUs;
