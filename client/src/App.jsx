import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Consult from './pages/Consult';
import Diseases from './pages/Diseases';

export default function App() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Navbar />
      <main id="main" className="wrap">
        <Routes>
          <Route path="/" element={<Consult />} />
          <Route path="/conditions" element={<Diseases />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="foot">
        <div className="wrap">
          <p>Arogya Disha AI gives general information only and is not a diagnosis. In an emergency, call your local emergency number.</p>
          <p>Symptom patterns learned from the <a href="https://www.kaggle.com/datasets/itachi9604/disease-symptom-description-dataset" target="_blank" rel="noreferrer">Disease Symptom Prediction</a> dataset by Pranay Patil (CC BY-SA 4.0), adapted. Treatment and prevention text was written separately.</p>
        </div>
      </footer>
    </>
  );
}
