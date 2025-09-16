import React from "react";
import ServiceCard from "./ServiceCard";
import {
  FaTruck,
  FaCertificate,
  FaHeadset,
  FaCogs,
  FaTools,
  FaUserTie,
} from "react-icons/fa";

const Service = () => {
  return (
    <div className="flex flex-col items-center justify-center h-screen py-12 bg-gradient-to-b from-blue-500 to-white">
      <h2 className="mb-12 text-5xl font-bold text-white">
        Why Choose SL BIKE PARTS?
      </h2>
      <div className="flex flex-wrap justify-center gap-8">
        <ServiceCard
          icon={FaTruck}
          title="Islandwide Fast Delivery"
          description="We deliver bike parts to every corner of Sri Lanka, quickly and securely."
        />
        <ServiceCard
          icon={FaCertificate}
          title="100% Genuine Parts"
          description="Shop with confidence—our inventory features only certified, authentic bike spare parts."
        />
        <ServiceCard
          icon={FaHeadset}
          title="Friendly Support"
          description="Our team is always ready to answer your questions and guide you to the right products."
        />
        <ServiceCard
          icon={FaCogs}
          title="All Brands & Models"
          description="Find spare parts for all major bike brands and models in one place."
        />
        <ServiceCard
          icon={FaTools}
          title="Installation Help"
          description="Get expert tips and video guides for installing your new bike parts."
        />
        <ServiceCard
          icon={FaUserTie}
          title="Bike Enthusiast Team"
          description="Our staff are passionate bikers, dedicated to helping you get the best out of your ride."
        />
      </div>
    </div>
  );
};

export default Service;
