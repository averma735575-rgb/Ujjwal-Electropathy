import React, { useEffect, useState } from "react";
import { Link, Route, Routes, useLocation, useNavigate, useParams } from "react-router-dom";
import { api, setAuthToken, resolveImageUrl } from "./api";
import { siteConfig } from "./siteConfig";
import { AlertTriangle, Activity, ArrowRight, CalendarDays, CheckCircle2, ChevronLeft, ChevronRight, Clock3, HeartHandshake, HeartPulse, LayoutDashboard, LifeBuoy, LogOut, Mail, MapPin, MessageCircle, Package, PhoneCall, Quote, ShieldCheck, Sparkles, Star, Stethoscope } from "lucide-react";
import { motion } from "framer-motion";
import Header from "./components/Header";
import Footer from "./components/Footer";
import FloatingCall from "./components/FloatingCall";
import LoadingSpinner from "./components/LoadingSpinner";
import HeroCarousel from "./components/HeroCarousel";
import ReviewCarousel from "./components/ReviewCarousel";
import TimingModal from "./components/TimingModal";
import NotFound from "./pages/NotFound";
import AdminApp from "./admin/AdminApp";
import { resolveServiceImage, fallbackServiceImage } from "./serviceImages";
import { serviceContent, whenToConsult } from "./serviceContent";
import aboutBanner from "./assets/home/about-banner.png";
import whyChooseUsBanner from "./assets/home/why-choose-us-banner.png";
import facilitiesBanner from "./assets/home/facilities-banner.png";
import teamBanner from "./assets/home/team-banner.png";
import heroBanner1 from "./assets/home/hero-banner.png";
import heroBanner2 from "./assets/home/hero-banner3.png";
import heroBanner3 from "./assets/home/hero-banner4.png";
import heroBanner4 from "./assets/home/hero-banner2.png";

const emergency = import.meta.env.VITE_EMERGENCY_PHONE || siteConfig.contact.emergency;

// Hero services - displayed in the home page hero section
const heroServices = [
  { _id: "h1", name: "Skin & Allergy Care", shortDescription: "Supportive wellness care for common skin concerns and allergy-related symptoms." },
  { _id: "h2", name: "Digestive Wellness", shortDescription: "Wellness support for digestive discomfort, acidity, bloating and related concerns." },
  { _id: "h3", name: "Headache & Migraine Support", shortDescription: "Supportive care for headache and migraine-related symptoms." },
  { _id: "h4", name: "Diabetes Wellness Support", shortDescription: "Lifestyle and wellness support for people managing diabetes alongside appropriate medical care." },
  { _id: "h5", name: "Blood Pressure Wellness", shortDescription: "Wellness support focused on healthy lifestyle and blood-pressure management alongside medical guidance." },
  { _id: "h6", name: "General Wellness", shortDescription: "	Personalized wellness support focused on overall health, lifestyle and well-being." }
];

// All services - used for Services page and other sections
const sampleServices = [
  { _id: "s1", name: "Skin & Allergy Care", shortDescription: "Supportive wellness care for common skin concerns and allergy-related symptoms." },
  { _id: "s2", name: "Digestive Wellness", shortDescription: "Wellness support for digestive discomfort, acidity, bloating and related concerns." },
  { _id: "s3", name: "Headache & Migraine Support", shortDescription: "Supportive care for headache and migraine-related symptoms." },
  { _id: "s4", name: "Diabetes Wellness Support", shortDescription: "Lifestyle and wellness support for people managing diabetes alongside appropriate medical care." },
  { _id: "s5", name: "Blood Pressure Wellness", shortDescription: "Wellness support focused on healthy lifestyle and blood-pressure management alongside medical guidance." },
  { _id: "s6", name: "Pain & Joint Wellness", shortDescription: "Supportive wellness care for common joint and musculoskeletal discomfort, including knee, shoulder, neck and back discomfort." },
  { _id: "s7", name: "Fatigue & General Weakness", shortDescription: "Supportive wellness care for people experiencing tiredness, low energy and general weakness, with appropriate assessment of possible underlying causes." },
  { _id: "s8", name: "General Wellness", shortDescription: "	Personalized wellness support focused on overall health, lifestyle and well-being." }
];

const sampleDoctors = [
  { _id: "d1", name: "Dr. Salil Goel", qualification: "BEMS", specialization: "Electropathy Consultation", experience: "10+ years" },
  { _id: "d2", name: "Dr. Meera Sharma", qualification: "BEMS", specialization: "Wellness & Follow-up Care", experience: "8+ years" },
  { _id: "d3", name: "Dr. Rohan Gupta", qualification: "BEMS", specialization: "Lifestyle Wellness Guidance", experience: "7+ years" },
  { _id: "d4", name: "Dr. Priya Singh", qualification: "BEMS", specialization: "Family Wellness Support", experience: "6+ years" }
];

// The homepage hero banner always uses these 4 slides with locally bundled
// images (no backend/API call). Edit this array directly to change the
// hero images, headings, or button text shown on the homepage.
const fallbackHeroSlides = [
  {
    _id: "hs1",
    badge: "CARE THAT PUTS YOU FIRST",
    title: "Professional Care.",
    highlight: "Compassionate Healing.",
    description: "Ujjwal Electropathy is a modern healthcare destination for patient-centered care, clinical consultation and wellness support.",
    image: heroBanner1,
    primaryButtonText: "Book Appointment",
    secondaryButtonText: "Emergency Call"
  },
  {
    _id: "hs2",
    badge: "PAIN RELIEF • STRESS RELIEF • ENERGY BOOST",
    title: "Better Health.",
    highlight: "Better Life.",
    description: "Empowering you to live a pain-free, balanced and healthy life.",
    image: heroBanner2,
    primaryButtonText: "Book Appointment",
    secondaryButtonText: "Emergency Call"
  },
  {
    _id: "hs3",
    badge: "ADVANCED TECHNOLOGY • NATURAL TREATMENT",
    title: "Modern Care.",
    highlight: "Rooted in Nature.",
    description: "A perfect blend of advanced technology and natural healing.",
    image: heroBanner3,
    primaryButtonText: "Book Appointment",
    secondaryButtonText: "Emergency Call"
  },
  {
    _id: "hs4",
    badge: "NATURAL HEALING • HOLISTIC CARE",
    title: "Care That Puts",
    highlight: "You First.",
    description: "Safe, non-invasive and effective electropathy treatments to restore balance and improve your overall well-being.",
    image: heroBanner4,
    primaryButtonText: "Book Appointment",
    secondaryButtonText: "Emergency Call"
  }
];

function App() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith("/admin");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) setAuthToken(token);
  }, []);

  if (isAdmin) {
    return (
      <Routes>
        <Route path="/admin/*" element={<AdminApp />} />
      </Routes>
    );
  }

  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/services/:id" element={<ServiceDetail />} />
          <Route path="/doctors" element={<Doctors />} />
          <Route path="/blogs" element={<Blogs />} />
          <Route path="/products" element={<Products />} />
          <Route path="/appointment" element={<Appointment />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <FloatingCall />
    </>
  );
}

function Home() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timingOpen, setTimingOpen] = useState(false);

  useEffect(() => {
    api.get("/doctors")
      .then((doctorsRes) => {
        setDoctors((doctorsRes.data.data.length ? doctorsRes.data.data : sampleDoctors).slice(0, 4));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // The homepage hero banner always uses the images bundled in
  // src/assets/home (imported above as fallbackHeroSlides). It no longer
  // fetches slide images from the backend API, so the hero section keeps
  // working correctly on static hosts like Netlify even when no backend
  // is deployed/reachable.

  return (
    <>
      <section className="home-banner-section hero-banner-section">
        <div className="container">
          <HeroCarousel slides={fallbackHeroSlides}>
            {/* Mobile-only quick actions: Department Timing, then the existing
                Book Appointment / Emergency Call buttons below, per the
                mobile layout (logo+hamburger header, hero, then these
                stacked action cards). Hidden on desktop, where the same
                three actions already live in the sticky header. */}
            <div className="mobile-quick-actions">
              <button type="button" className="btn outline" onClick={() => setTimingOpen(true)}>
                <Clock3 size={18} /> Department Timing
              </button>
            </div>
            <div className="hero-actions" style={{ justifyContent: "center", marginTop: 24 }}>
              <Link className="btn primary" to="/appointment">
                Book Appointment <ArrowRight size={18} />
              </Link>
              <a className="btn outline" href={`tel:${emergency}`}>
                Emergency Call <PhoneCall size={18} />
              </a>
            </div>
          </HeroCarousel>
        </div>
        <TimingModal open={timingOpen} onClose={() => setTimingOpen(false)} />
      </section>

      <section className="home-banner-section about-banner-section">
        <div className="container">
          <img className="home-banner-img" src={aboutBanner} alt="About Us - Ujjwal Electropathy" />
          <div style={{ textAlign: "center", marginTop: 24 }}>
            <Link className="btn primary" to="/about">More about us <ArrowRight size={18} /></Link>
          </div>
        </div>
      </section>

      <section className="home-banner-section why-us-banner-section">
        <div className="container">
          <img className="home-banner-img" src={whyChooseUsBanner} alt="Why Choose Us - Trusted by Thousands, Committed to Excellence" />
        </div>
      </section>

      <section className="high-quality-services-section">
        <div className="container">
          <div className="services-content">
            <h2 className="services-heading">High Quality Services for You.</h2>
            <div className="services-grid">
              {heroServices.map((service) => (
                <motion.div key={service._id} className="service-card-item" whileHover={{ y: -6 }}>
                  <div className="icon-box">
                    {service._id === "h6" ? <PhoneCall size={24} /> : <ShieldCheck size={24} />}
                  </div>
                  <h3>{service.name}</h3>
                  <p>{service.shortDescription}</p>
                  <Link to="/services" className="service-link">Learn more <ArrowRight size={16} /></Link>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="home-banner-section facility-banner-section">
        <div className="container">
          <img className="home-banner-img" src={facilitiesBanner} alt="Advanced Facilities for Your Care" />
        </div>
      </section>

      <section className="section reviews-section">
        <div className="container">
          <div className="reviews-heading">
            <span className="eyebrow">WHAT OUR PATIENTS SAY</span>
            <h2>Trusted by Our <em>Patients</em></h2>
            <p>Real experiences from our patients who have benefited from our care and support.</p>
          </div>
          <ReviewCarousel />
        </div>
      </section>

      <section className="home-banner-section team-banner-section">
        <div className="container">
          <img className="home-banner-img" src={teamBanner} alt="Meet Our Expert Team" />
          <div className="team-cta-wrapper" style={{ textAlign: "center", marginTop: 24 }}>
            <Link className="btn primary" to="/doctors">View More <ArrowRight size={18} /></Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container section-head">
          <div>
            <span className="eyebrow">OUR TEAM</span>
            <h2>Meet Our Doctors</h2>
          </div>
          <Link className="text-link" to="/doctors">
            View doctor team <ArrowRight size={16} />
          </Link>
        </div>
        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="cards four">
            {doctors.length ? doctors.map((doctor) => (
              <motion.div key={doctor._id} className="doctor-card" whileHover={{ y: -6 }}>
                {doctor.image ? (
                  <div className="doctor-photo-wrap">
                    <img className="doctor-photo" src={resolveImageUrl(doctor.image)} alt={doctor.name} />
                  </div>
                ) : (
                  <div className="doctor-avatar">{doctor.name?.split(" ").map((word) => word[0]).join("").slice(0, 2)}</div>
                )}
                <h3>{doctor.name}</h3>
                <p>{doctor.specialization}</p>
                {doctor.experience && <small>{doctor.experience}</small>}
              </motion.div>
            )) : <div className="empty">Doctor profiles will appear here soon.</div>}
          </div>
        )}
      </section>
    </>
  );
}

const missionPoints = [
  { icon: HeartHandshake, text: "Comfortable consultation experience" },
  { icon: CalendarDays, text: "Simple and accessible appointment services" },
  { icon: MessageCircle, text: "Clear information about healthcare and wellness services" },
  { icon: LifeBuoy, text: "Continuous patient support" },
  { icon: CheckCircle2, text: "Responsive assistance for patient queries" }
];

const facilities = [
  {
    icon: Stethoscope,
    title: "Consultation Facility",
    description: "Convenient consultation support to help patients discuss their healthcare and wellness needs.",
    linkTo: "/appointment",
    linkLabel: "Book consultation"
  },
  {
    icon: CalendarDays,
    title: "Appointment Facility",
    description: "Simple appointment booking so patients can conveniently connect with the healthcare team.",
    linkTo: "/appointment",
    linkLabel: "Book appointment"
  },
  {
    icon: Package,
    title: "Medicine Availability",
    description: "Access to the medicines available through Ujjwal Electropathy, with product information available on the website.",
    linkTo: "/products",
    linkLabel: "View medicines"
  },
  {
    icon: LifeBuoy,
    title: "Patient Support",
    description: "Responsive support for general queries, appointments, medicines, and available services.",
    linkTo: "/contact",
    linkLabel: "Contact us"
  }
];

function About() {
  const emergencyTel = (siteConfig.contact.emergency || "").replace(/\s+/g, "").replace(/[^+\d]/g, "");

  return (
    <>
      <section className="page section">
        <div className="container">
          <span className="eyebrow">ABOUT US</span>
          <h1 className="page-title">About Ujjwal Electropathy</h1>

          <motion.div
            className="split about-content"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
          >
            <div>
              <h2>Patient-first healthcare with a modern experience.</h2>
              <p>
                Ujjwal Electropathy is committed to providing accessible and patient-focused healthcare and
                wellness support. Our aim is to make the healthcare experience simple, comfortable, and
                convenient for every patient.
              </p>
              <p>
                We provide consultation, wellness support, appointment assistance, and access to our range of
                medicines and healthcare services. Our approach focuses on understanding patient needs and
                providing clear information and ongoing support.
              </p>
            </div>
            <img
              src={aboutBanner}
              alt="Ujjwal Electropathy healthcare consultation and wellness support"
              className="about-banner-img"
              loading="lazy"
            />
          </motion.div>

          <div className="stats about-stats">
            <div><b>10+</b><span>Healthcare Services</span></div>
            <div><b>5K+</b><span>Patient Interactions</span></div>
            <div><b>24/7</b><span>Emergency Contact</span></div>
            <div><b>100%</b><span>Patient Focus</span></div>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <span className="eyebrow">OUR MISSION</span>
          <h2 className="section-heading">Our Mission</h2>
          <p className="section-lead">
            Our mission is to make healthcare and wellness support accessible, convenient, and patient-focused.
          </p>
          <motion.div
            className="grid-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
          >
            {missionPoints.map(({ icon: Icon, text }) => (
              <div className="mini-feature" key={text}>
                <div className="icon-box"><Icon size={20} /></div>
                <p>{text}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <span className="eyebrow">OUR VISION</span>
          <h2 className="section-heading">Our Vision</h2>
          <motion.div
            className="vision-panel"
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
          >
            <div className="icon-box large"><Sparkles size={28} /></div>
            <div>
              <p>
                Our vision is to build a trusted and accessible healthcare and wellness platform where patients
                can easily find information, connect with healthcare professionals, access medicines, and
                receive timely support.
              </p>
              <p>
                We continuously aim to improve the patient experience through better accessibility, convenient
                services, and responsible healthcare support.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <span className="eyebrow">OUR FACILITIES</span>
          <h2 className="section-heading">Our Facilities</h2>
          <div className="cards three about-facilities">
            {facilities.map(({ icon: Icon, title, description, linkTo, linkLabel }) => (
              <motion.div className="service-card" key={title} whileHover={{ y: -6 }}>
                <div className="icon-box"><Icon size={22} /></div>
                <h3>{title}</h3>
                <p>{description}</p>
                <Link to={linkTo} className="text-link">{linkLabel} <ArrowRight size={16} /></Link>
              </motion.div>
            ))}
            <motion.div className="service-card" whileHover={{ y: -6 }}>
              <div className="icon-box"><PhoneCall size={22} /></div>
              <h3>Emergency Phone Assistance</h3>
              <p>
                Phone assistance is available for urgent queries and guidance. For medical emergencies, patients
                should contact the appropriate emergency medical service immediately.
              </p>
              <a href={`tel:${emergencyTel}`} className="text-link">{siteConfig.contact.emergency} <ArrowRight size={16} /></a>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="section about-cta">
        <div className="container about-cta-inner">
          <h2>Your Healthcare Journey Starts Here</h2>
          <p>Explore our healthcare and wellness services, connect with our team, or book an appointment for convenient support.</p>
          <div className="about-cta-actions">
            <Link to="/appointment" className="btn primary">Book an Appointment</Link>
            <Link to="/products" className="btn outline">Explore Our Medicines</Link>
            <Link to="/contact" className="btn outline">Contact Us</Link>
            {siteConfig.mapsUrl && (
              <a href={siteConfig.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn outline">
                <MapPin size={16} /> View on Google Maps
              </a>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

function Page({ title, eyebrow, children }) {
  return (
    <section className="page section">
      <div className="container">
        <span className="eyebrow">{eyebrow}</span>
        <h1 className="page-title">{title}</h1>
        {children}
      </div>
    </section>
  );
}

// Clinical Service images are ALWAYS rendered as direct frontend assets via
// resolveServiceImage() -> <img src="...">. They are never fetched through
// a backend API call. See ./serviceImages.js for the full explanation.
function ServiceCardImage({ service }) {
  const [src, setSrc] = useState(() => resolveServiceImage(service));

  return (
    <div className="service-card-image-wrap">
      <img
        className="service-card-image"
        src={src}
        alt={service.name}
        loading="lazy"
        onError={() => setSrc(fallbackServiceImage)}
      />
    </div>
  );
}

function Services() {
  const [data, setData] = useState(sampleServices);

  useEffect(() => {
    api.get("/services").then((res) => setData(res.data.data.length ? res.data.data : sampleServices)).catch(() => {});
  }, []);

  return (
    <Page title="Clinical Services" eyebrow="OUR SERVICES">
      <div className="cards three services-cards-grid">
        {data.map((service) => (
          <div className="service-card service-card-with-image" key={service._id}>
            <ServiceCardImage service={service} />
            <div className="service-card-body">
              <div className="icon-box"><ShieldCheck /></div>
              <h3>{service.name}</h3>
              <p>{service.shortDescription || service.description}</p>
              <div className="service-actions">
                <Link to={`/services/${service._id}`} className="text-link">View details <ArrowRight size={16} /></Link>
                <Link to="/appointment" className="btn outline small">Book consultation</Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Page>
  );
}

function ServiceDetail() {
  const { id } = useParams();
  const [service, setService] = useState(null);
  const [allServices, setAllServices] = useState(sampleServices);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fallback = sampleServices.find((item) => item._id === id) || null;

    api.get("/services")
      .then((res) => {
        const list = res.data.data.length ? res.data.data : sampleServices;
        setAllServices(list);
        setService(list.find((item) => item._id === id) || fallback);
      })
      .catch(() => setService(fallback))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <Page title="Loading Service" eyebrow="CLINICAL SERVICE">
        <LoadingSpinner />
      </Page>
    );
  }

  if (!service) {
    return (
      <Page title="Service Not Found" eyebrow="CLINICAL SERVICE">
        <div className="empty">This service is not available right now. Please explore the full list of clinical services.</div>
      </Page>
    );
  }

  const content = serviceContent[service.name] || {};
  const symptoms = content.commonConcerns || [];
  const benefits = (Array.isArray(service.benefits) && service.benefits.length ? service.benefits : content.benefits) || [];
  const longDescription = service.fullDescription || content.longDescription || service.description || service.shortDescription;
  const relatedServices = allServices.filter((item) => item._id !== service._id).slice(0, 3);
  const emergencyTel = emergency.replace(/\s+/g, "").replace(/[^+\d]/g, "");

  return (
    <Page title={service.name} eyebrow="CLINICAL SERVICE">
      <div className="service-detail service-detail-with-image">
        <div className="service-detail-panel">
          <div className="service-detail-image-wrap">
            <img
              className="service-detail-image"
              src={resolveServiceImage(service)}
              alt={service.name}
              loading="lazy"
              onError={(e) => { e.currentTarget.src = fallbackServiceImage; }}
            />
          </div>

          <h2>{service.name}</h2>
          <p>{longDescription}</p>

          <div className="service-detail-meta">
            <span><Clock3 size={16} /> Patient-first care</span>
            <span><Stethoscope size={16} /> Personalized consultation</span>
          </div>

          <div className="service-detail-actions">
            <Link className="btn primary" to="/appointment">Book Appointment <ArrowRight size={18} /></Link>
            <a className="btn emergency" href={`tel:${emergencyTel}`}>
              Emergency Call <PhoneCall size={18} />
            </a>
          </div>

          {symptoms.length > 0 && (
            <div className="service-detail-block">
              <h3><Activity size={18} /> Common Symptoms / Concerns</h3>
              <ul className="service-detail-list">
                {symptoms.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          )}

          {benefits.length > 0 && (
            <div className="service-detail-block">
              <h3><CheckCircle2 size={18} /> Benefits / Support Areas</h3>
              <ul className="service-detail-list">
                {benefits.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          )}

          <div className="service-disclaimer">
            <AlertTriangle size={18} />
            <p>{whenToConsult}</p>
          </div>
        </div>

        <div className="service-detail-side">
          <div className="service-detail-card">
            <span className="eyebrow">WHY THIS SERVICE?</span>
            <ul>
              <li>Focused consultation to understand patient needs and wellness goals.</li>
              <li>Clear guidance designed around comfort, follow-up care, and long-term support.</li>
              <li>Supportive process that helps patients make informed healthcare decisions.</li>
            </ul>
          </div>

          {relatedServices.length > 0 && (
            <div className="service-detail-card related-services-card">
              <span className="eyebrow">RELATED SERVICES</span>
              {relatedServices.map((item) => (
                <Link key={item._id} to={`/services/${item._id}`} className="related-service-link">
                  <span className="related-service-thumb">
                    <img src={resolveServiceImage(item)} alt={item.name} loading="lazy" onError={(e) => { e.currentTarget.src = fallbackServiceImage; }} />
                  </span>
                  <span>{item.name}</span>
                  <ArrowRight size={16} />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </Page>
  );
}

function Doctors() {
  const [data, setData] = useState(sampleDoctors);

  useEffect(() => {
    api.get("/doctors").then((res) => setData(res.data.data.length ? res.data.data : sampleDoctors)).catch(() => {});
  }, []);

  return (
    <Page title="Doctor Team" eyebrow="OUR TEAM">
      <div className="cards three">
        {data.length ? data.map((doctor) => (
          <div className="doctor-card" key={doctor._id}>
            {doctor.image ? (
              <div className="doctor-photo-wrap">
                <img className="doctor-photo" src={resolveImageUrl(doctor.image)} alt={doctor.name} />
              </div>
            ) : (
              <div className="doctor-avatar">{doctor.name?.split(" ").map((word) => word[0]).join("").slice(0, 2)}</div>
            )}
            <h3>{doctor.name}</h3>
            <p>{doctor.specialization}</p>
            <b>{doctor.qualification}</b>
            {doctor.experience && <small>{doctor.experience}</small>}
            <Link className="btn primary small" to="/appointment">Book Appointment</Link>
          </div>
        )) : <Empty text="Doctor profiles will appear here after they are added by the admin." />}
      </div>
    </Page>
  );
}

function Products() {
  const [data, setData] = useState([]);

  useEffect(() => {
    api.get("/products").then((res) => setData(res.data.data)).catch(() => {});
  }, []);

  return (
    <Page title="Our Medicines" eyebrow="PRODUCTS">
      <div className="notice">Product information shown here should be replaced with verified, organization-approved details.</div>
      <div className="cards three">
        {data.length ? data.map((product) => (
          <div className="product-card" key={product._id}>
            {product.image ? (
              <div className="product-image-wrap">
                <img className="product-image" src={resolveImageUrl(product.image)} alt={product.name} />
              </div>
            ) : (
              <div className="product-icon"><Package /></div>
            )}
            <h3>{product.name}</h3>
            <span className="tag">{product.category}</span>
            <p>{product.description}</p>
            <b>{product.availability ? "Available" : "Currently unavailable"}</b>
            <Link to="/contact">Enquire Now <ArrowRight size={16} /></Link>
          </div>
        )) : <Empty text="Products will appear here after they are added by the admin." />}
      </div>
    </Page>
  );
}

function Blogs() {
  const posts = [
    {
      title: "Simple habits for everyday wellness",
      excerpt: "Practical reminders for hydration, rest, routine checkups, and speaking to a doctor early when symptoms continue."
    },
    {
      title: "How to prepare for your consultation",
      excerpt: "Bring current medicines, previous reports, symptoms, allergies, and a clear timeline so your doctor can guide you better."
    },
    {
      title: "When to call for urgent help",
      excerpt: "Severe pain, breathing difficulty, fainting, injury, or rapidly worsening symptoms should be treated as urgent."
    }
  ];

  return (
    <Page title="Health Blog" eyebrow="BLOG">
      <div className="cards three">
        {posts.map((post) => (
          <article className="service-card" key={post.title}>
            <div className="icon-box"><HeartPulse /></div>
            <h3>{post.title}</h3>
            <p>{post.excerpt}</p>
            <Link to="/appointment">Consult now <ArrowRight size={16} /></Link>
          </article>
        ))}
      </div>
    </Page>
  );
}

function Appointment() {
  const [doctors, setDoctors] = useState([]);
  const [doctorLoading, setDoctorLoading] = useState(true);
  const [doctorError, setDoctorError] = useState("");
  const [services, setServices] = useState(sampleServices);
  const [form, setForm] = useState({ patientName: "", phone: "", email: "", age: "", gender: "", doctor: "", service: "", appointmentDate: "", appointmentTime: "", message: "" });
  const [status, setStatus] = useState({ type: "", msg: "" });

  useEffect(() => {
    let isMounted = true;

    api.get("/doctors")
      .then((response) => {
        if (isMounted) {
          setDoctors(Array.isArray(response.data.data) ? response.data.data : []);
          setDoctorError("");
        }
      })
      .catch((error) => {
        console.error("Unable to load doctors for appointment form:", error);
        if (isMounted) setDoctorError("Unable to load doctors. You can still submit without selecting one.");
      })
      .finally(() => {
        if (isMounted) setDoctorLoading(false);
      });

    api.get("/services")
      .then((response) => {
        if (isMounted && Array.isArray(response.data.data)) setServices(response.data.data);
      })
      .catch((error) => {
        console.error("Unable to load services for appointment form:", error);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setStatus({ type: "", msg: "" });
    if (!form.patientName || !form.phone || !form.appointmentDate || !form.appointmentTime) {
      setStatus({ type: "error", msg: "Please complete all required fields." });
      return;
    }

    try {
      const response = await api.post("/appointments", form);
      setStatus({ type: "success", msg: "Appointment request submitted successfully." });
      setForm({ patientName: "", phone: "", email: "", age: "", gender: "", doctor: "", service: "", appointmentDate: "", appointmentTime: "", message: "" });
    } catch (error) {
      setStatus({ type: "error", msg: error.response?.data?.message || "Unable to submit appointment." });
    }
  };

  return (
    <Page title="Book an Appointment" eyebrow="APPOINTMENT">
      <div className="form-wrap">
        <form className="form-grid" onSubmit={submit}>
          <Field label="Patient Name" value={form.patientName} onChange={(value) => setForm({ ...form, patientName: value })} required />
          <Field label="Phone Number" value={form.phone} onChange={(value) => setForm({ ...form, phone: value })} required />
          <Field label="Email" type="email" value={form.email} onChange={(value) => setForm({ ...form, email: value })} />
          <Field label="Age" type="number" value={form.age} onChange={(value) => setForm({ ...form, age: value })} />
          <Select label="Gender" value={form.gender} onChange={(value) => setForm({ ...form, gender: value })} options={[{ value: "Male", label: "Male" }, { value: "Female", label: "Female" }, { value: "Other", label: "Other" }]} />
          <Select
            label="Doctor"
            value={form.doctor}
            onChange={(value) => setForm({ ...form, doctor: value })}
            options={doctors.map((doctor) => ({ value: doctor._id, label: doctor.name }))}
            placeholder={doctorLoading ? "Loading doctors..." : doctors.length ? "Select Doctor" : "No doctors available"}
          />
          {doctorError
            ? <div className="form-status error">{doctorError}</div>
            : !doctorLoading && doctors.length === 0 && <div className="notice full">No doctors are currently listed. You can still submit an appointment request without selecting one.</div>}
          <Select label="Service" value={form.service} onChange={(value) => setForm({ ...form, service: value })} options={services.map((service) => ({ value: service._id, label: service.name }))} />
          <Field label="Preferred Date" type="date" value={form.appointmentDate} onChange={(value) => setForm({ ...form, appointmentDate: value })} required min={new Date().toISOString().split('T')[0]} />
          <Field label="Preferred Time" type="time" value={form.appointmentTime} onChange={(value) => setForm({ ...form, appointmentTime: value })} required />
          <label className="field full">
            <span>Message</span>
            <textarea rows="5" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Tell us anything important for the appointment" />
          </label>
          {status.msg && <div className={`form-status ${status.type}`}>{status.msg}</div>}
          <button className="btn primary full" type="submit">Submit Appointment Request <CalendarDays size={18} /></button>
        </form>
      </div>
    </Page>
  );
}

function Contact() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const [status, setStatus] = useState({ type: "", msg: "" });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      setStatus({ type: "error", msg: "Name, email, and message are required." });
      return;
    }
    try {
      await api.post("/contact", form);
      setStatus({ type: "success", msg: "Your message has been sent successfully." });
      setForm({ name: "", email: "", phone: "", subject: "", message: "" });
    } catch (error) {
      setStatus({ type: "error", msg: error.response?.data?.message || "Unable to send message." });
    }
  };

  return (
    <Page title="Contact Us" eyebrow="GET IN TOUCH">
      <div className="contact-grid">
        <div className="contact-panel">
          <div>
            <p><strong>Address:</strong> <a href={siteConfig.mapsUrl} target="_blank" rel="noopener noreferrer">{siteConfig.contact.address}</a></p>
            <p><strong>Phone:</strong> <a href={`tel:${siteConfig.contact.phone}`}>{siteConfig.contact.phone}</a></p>
            <p><strong>Emergency:</strong> <a href={`tel:${emergency}`}>{emergency}</a></p>
            <p><strong>Email:</strong> <a href={`mailto:${siteConfig.contact.email}`}>{siteConfig.contact.email}</a></p>
          </div>
          <iframe
            className="contact-map"
            title="Ujjwal Electro Homeo Center location"
            src={siteConfig.mapsEmbedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
        <form className="contact-form" onSubmit={submit}>
          <Field label="Name" value={form.name} onChange={(value) => setForm({ ...form, name: value })} required />
          <Field label="Email" type="email" value={form.email} onChange={(value) => setForm({ ...form, email: value })} required />
          <Field label="Phone" value={form.phone} onChange={(value) => setForm({ ...form, phone: value })} />
          <Field label="Subject" value={form.subject} onChange={(value) => setForm({ ...form, subject: value })} />
          <label className="field full">
            <span>Message *</span>
            <textarea required rows="6" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
          </label>
          {status.msg && <div className={`form-status ${status.type}`}>{status.msg}</div>}
          <button className="btn primary full" type="submit">Send Message <Mail size={18} /></button>
        </form>
      </div>
    </Page>
  );
}

function Field({ label, value, onChange, type = "text", required = false, min = undefined }) {
  return (
    <label className="field">
      <span>{label}{required ? " *" : ""}</span>
      <input required={required} type={type} value={value} onChange={(e) => onChange(e.target.value)} min={min} />
    </label>
  );
}

function Select({ label, value, onChange, options, placeholder = `Select ${label}` }) {
  return (
    <label className="field">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{placeholder}</option>
        {options.map((option) => {
          const item = typeof option === "string" ? { value: option, label: option } : option;
          return <option key={item.value} value={item.value}>{item.label}</option>;
        })}
      </select>
    </label>
  );
}

function Empty({ text }) {
  return <div className="empty">{text}</div>;
}

export default App;
