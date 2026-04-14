'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { PersonalDetails } from '@/types/personal';
import { AboutModal } from '@/components/AboutModal';

// Nepean, Ottawa coordinates
const NEPEAN_COORDS = { lat: 45.2842, lon: -75.7484 };

interface NavbarProps {
  personal: PersonalDetails;
}

export function Navbar({ personal }: NavbarProps) {
  const [showAbout, setShowAbout] = useState(false);
  const [temperature, setTemperature] = useState<number | null>(null);
  const [weatherCode, setWeatherCode] = useState<number | null>(null);
  const [isDay, setIsDay] = useState<boolean | null>(null);

  useEffect(() => {
    // Fetch current weather for Nepean, Ottawa on page load
    const fetchWeather = async () => {
      try {
        const response = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${NEPEAN_COORDS.lat}&longitude=${NEPEAN_COORDS.lon}&current=apparent_temperature,weather_code,is_day&timezone=auto`
        );
        const data = await response.json();
        setTemperature(Math.round(data.current.apparent_temperature));
        setWeatherCode(data.current.weather_code);
        setIsDay(data.current.is_day === 1);
      } catch (error) {
        console.error('Failed to fetch weather:', error);
      }
    };
    fetchWeather();
  }, []);

  return (
    <nav className="z-50 bg-white pt-20">
      <div className="pl-8 sm:pl-60 pr-8 py-4 flex flex-col gap-3">
        {/* Left - Name */}
        <Link href="/" className="w-fit text-[40px] font-normal text-[#000000] hover:text-[#212121] tracking-tight transition-colors duration-200">
          {personal.name}
        </Link>

        {/* Right - Navigation Links */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-8">
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              setShowAbout(true);
            }}
            className="font-mono text-base uppercase transition-all duration-200 cursor-pointer"
            style={{ color: '#999999' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = '#000000';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = '#999999';
            }}
          >
            /About
          </a>
          <a
            href={`mailto:${personal.email}`}
            className="font-mono text-base uppercase transition-all duration-200 cursor-pointer"
            style={{ color: '#999999' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = '#000000';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = '#999999';
            }}
          >
            /Email
          </a>
          <a
            href={personal.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-base uppercase transition-all duration-200 cursor-pointer"
            style={{ color: '#999999' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = '#000000';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = '#999999';
            }}
          >
            /LinkedIn
          </a>
          <a
            href={`https://x.com/${personal.xHandle}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-base uppercase transition-all duration-200 cursor-pointer"
            style={{ color: '#999999' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = '#000000';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = '#999999';
            }}
          >
            /X
          </a>
        </div>
      </div>

      {showAbout && <AboutModal onClose={() => setShowAbout(false)} temperature={temperature} weatherCode={weatherCode} isDay={isDay} />}
    </nav>
  );
}
