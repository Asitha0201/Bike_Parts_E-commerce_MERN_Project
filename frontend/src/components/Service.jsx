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
      <h2 className="mb-12 text-5xl font-bold text-white">Our Services</h2>
      <div className="flex flex-wrap justify-center">
        <ServiceCard
          icon={FaTruck}
          title="Fast & Secure Delivery"
          description="Get your bike parts delivered quickly and safely to your doorstep."
        />
        <ServiceCard
          icon={FaCertificate}
          title="Genuine Spare Parts"
          description="We offer only certified and genuine bike spare parts for all models."
        />
        <ServiceCard
          icon={FaHeadset}
          title="24/7 Customer Support"
          description="Our support team is available round the clock to assist you."
        />
        <ServiceCard
          icon={FaCogs}
          title="Wide Range of Parts"
          description="Choose from a vast selection of parts for various bike brands."
        />
        <ServiceCard
          icon={FaTools}
          title="Expert Installation Advice"
          description="Get professional tips and guides for installing your bike parts."
        />
        <ServiceCard
          icon={FaUserTie}
          title="Experienced Staff"
          description="Our team is knowledgeable and ready to help you find the right parts."
        />
      </div>
    </div>
  );
};

export default Service;
