import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  ChevronRight,
  Leaf,
  Calendar,
  BarChart3,
  Cloud,
  Shield,
  Users,
} from "lucide-react";

const Home = () => {
  return (
    <div className="min-h-screen bg-white">
      {/* Navigation Header */}
      <header className="sticky top-0 z-10 w-full border-b bg-white/95 backdrop-blur">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <Leaf className="h-6 w-6 text-green-600" />
            <span className="text-xl font-bold">Slate Agri Crop</span>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <a
              href="#features"
              className="text-sm font-medium hover:text-green-600 transition-colors"
            >
              Features
            </a>
            <a
              href="#industries"
              className="text-sm font-medium hover:text-green-600 transition-colors"
            >
              Industries
            </a>
            <a
              href="#about"
              className="text-sm font-medium hover:text-green-600 transition-colors"
            >
              About
            </a>
            <a
              href="#contact"
              className="text-sm font-medium hover:text-green-600 transition-colors"
            >
              Contact
            </a>
          </nav>
          <div className="flex items-center gap-4">
            <Link to="/login">
              <Button variant="outline" className="hidden sm:flex">
                Log in
              </Button>
            </Link>
            <Link to="/signup">
              <Button className="bg-green-600 hover:bg-green-700">
                Sign up
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white to-green-50 py-20 md:py-32">
        <div className="container relative z-10">
          <div className="grid gap-8 md:grid-cols-2 md:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="flex flex-col gap-6"
            >
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight">
                Revolutionize Your{" "}
                <span className="text-green-600">Agricultural</span> Operations
              </h1>
              <p className="text-lg text-gray-600 md:text-xl">
                Monitor crop health, optimize farming schedules, track yields,
                and make data-driven agricultural decisions with Slate Agri
                Crop.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Link to="/signup">
                  <Button size="lg" className="bg-green-600 hover:bg-green-700">
                    Get Started
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/demo">
                  <Button size="lg" variant="outline">
                    Request Demo
                  </Button>
                </Link>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="relative"
            >
              <img
                src="https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=800&q=80"
                alt="Agricultural field with technology"
                className="rounded-lg shadow-xl w-full object-cover"
              />
            </motion.div>
          </div>
        </div>
        <div className="absolute -bottom-48 -right-48 h-96 w-96 rounded-full bg-green-100 blur-3xl opacity-50"></div>
        <div className="absolute -top-48 -left-48 h-96 w-96 rounded-full bg-green-100 blur-3xl opacity-50"></div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Key Features</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Our comprehensive agricultural management platform provides
              everything you need to optimize your farming operations.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: <Leaf className="h-10 w-10 text-green-600" />,
                title: "Crop Health Monitoring",
                description:
                  "Real-time monitoring of crop health with advanced analytics and early detection of diseases or nutrient deficiencies.",
              },
              {
                icon: <Calendar className="h-10 w-10 text-green-600" />,
                title: "Farming Schedule Optimization",
                description:
                  "AI-powered scheduling tools to optimize planting, irrigation, fertilization, and harvesting activities.",
              },
              {
                icon: <BarChart3 className="h-10 w-10 text-green-600" />,
                title: "Yield Tracking & Analytics",
                description:
                  "Comprehensive yield tracking with historical data analysis to improve future crop performance.",
              },
              {
                icon: <Cloud className="h-10 w-10 text-green-600" />,
                title: "Weather Integration",
                description:
                  "Integration with weather forecasting services to help plan farming activities and mitigate weather-related risks.",
              },
              {
                icon: <Shield className="h-10 w-10 text-green-600" />,
                title: "Role-Based Access Control",
                description:
                  "Secure access management with different permission levels for admins, managers, workers, and vendors.",
              },
              {
                icon: <Users className="h-10 w-10 text-green-600" />,
                title: "Resource Management",
                description:
                  "Efficient management of workforce, equipment, and supplies to optimize resource allocation.",
              },
            ].map((feature, index) => (
              <Card
                key={index}
                className="border-0 shadow-lg hover:shadow-xl transition-shadow"
              >
                <CardContent className="p-6 flex flex-col items-center text-center">
                  <div className="p-3 bg-green-50 rounded-full mb-4">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Industries Section */}
      <section id="industries" className="py-20 bg-green-50">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">
              Perfect for These Industries
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Our platform is designed to meet the specific needs of various
              agricultural sectors.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {[
              "Agriculture",
              "Farming",
              "Food Processing",
              "Agri-Tech",
              "Supply Chain",
              "Research",
            ].map((industry, index) => (
              <Card
                key={index}
                className="border-0 shadow-md hover:shadow-lg transition-shadow bg-white"
              >
                <CardContent className="p-4 flex flex-col items-center justify-center text-center h-32">
                  <h3 className="font-medium text-lg">{industry}</h3>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-white">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">
              Trusted by Agricultural Leaders
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              See what our customers have to say about Slate Agri Crop.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                quote:
                  "Slate Agri Crop has transformed how we manage our farming operations. The crop monitoring features alone have increased our yield by 20%.",
                name: "Sarah Johnson",
                role: "Farm Manager, Green Valley Farms",
                avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah",
              },
              {
                quote:
                  "The role-based access control is perfect for our large operation. I can delegate tasks while maintaining oversight of all activities.",
                name: "Michael Rodriguez",
                role: "Agricultural Director, Harvest Solutions",
                avatar:
                  "https://api.dicebear.com/7.x/avataaars/svg?seed=Michael",
              },
              {
                quote:
                  "As a research institution, we appreciate the detailed analytics and data export capabilities. It's made our agricultural studies much more efficient.",
                name: "Dr. Emily Chen",
                role: "Lead Researcher, AgriScience Institute",
                avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Emily",
              },
            ].map((testimonial, index) => (
              <Card key={index} className="border-0 shadow-lg">
                <CardContent className="p-6">
                  <p className="italic text-gray-600 mb-6">
                    "{testimonial.quote}"
                  </p>
                  <div className="flex items-center gap-4">
                    <img
                      src={testimonial.avatar}
                      alt={testimonial.name}
                      className="h-12 w-12 rounded-full"
                    />
                    <div>
                      <p className="font-medium">{testimonial.name}</p>
                      <p className="text-sm text-gray-500">
                        {testimonial.role}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-green-600 text-white">
        <div className="container">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold mb-6">
              Ready to Transform Your Agricultural Operations?
            </h2>
            <p className="text-xl mb-8 opacity-90">
              Join thousands of agricultural businesses that are already
              benefiting from Slate Agri Crop.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link to="/signup">
                <Button
                  size="lg"
                  variant="secondary"
                  className="w-full sm:w-auto"
                >
                  Get Started Now
                </Button>
              </Link>
              <Link to="/contact">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white text-white hover:bg-white hover:text-green-600 w-full sm:w-auto"
                >
                  Contact Sales
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="font-bold text-white mb-4">Product</h3>
              <ul className="space-y-2">
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Pricing
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Case Studies
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Documentation
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold text-white mb-4">Company</h3>
              <ul className="space-y-2">
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    About
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Team
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Careers
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Contact
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold text-white mb-4">Resources</h3>
              <ul className="space-y-2">
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Blog
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Newsletter
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Events
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Help Center
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold text-white mb-4">Legal</h3>
              <ul className="space-y-2">
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Privacy
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Terms
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Security
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <Separator className="bg-gray-800 my-8" />
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <Leaf className="h-5 w-5 text-green-500" />
              <span className="text-white font-bold">Slate Agri Crop</span>
            </div>
            <p className="text-sm">
              © {new Date().getFullYear()} Hinfinity. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
