import React, { useEffect, useRef, useState } from 'react'
import './Weather.css'
import search_icon from '../assets/search.png'
import clear_icon from '../assets/sun.png'
import cloud_icon from '../assets/cloudy.png'
import dizzels_icon from '../assets/dizzels.png'
import rain_icon from '../assets/rain.png'
import snow_icon from '../assets/snow.png'
import wind_icon from '../assets/windy.png'
import humidity_icon from '../assets/humiditity.png'

const Weather = () => {
  const inputRef = useRef();
  const [weatherData, setWeatherData] = useState({});
  const [forecast, setForecast] = useState([]);
  const [suggestions, setSuggestions] = useState([]);

  const allIcons = {
    "01d": clear_icon,
    "01n": clear_icon,
    "02d": cloud_icon,
    "02n": cloud_icon,
    "03d": cloud_icon,
    "03n": cloud_icon,
    "04d": dizzels_icon,
    "04n": dizzels_icon,
    "09d": rain_icon,
    "09n": rain_icon,
    "10d": rain_icon,
    "10n": rain_icon,
    "13d": snow_icon,
    "13n": snow_icon,
  }

  const search = async (city) => {
    if (city === "") {
      alert("Enter city name");
      return;
    }
    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${import.meta.env.VITE_APP_ID}`;
      const response = await fetch(url);
      const data = await response.json();

      const icon = allIcons[data.weather[0].icon] || clear_icon;
      setWeatherData({
        humidity: data.main.humidity,
        windSpeed: data.wind.speed,
        temperature: Math.floor(data.main.temp),
        location: data.name,
        sunrise: new Date(data.sys.sunrise * 1000).toLocaleTimeString(),
        sunset: new Date(data.sys.sunset * 1000).toLocaleTimeString(),
        icon: icon
      });

      
      const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${import.meta.env.VITE_APP_ID}`;
      const forecastRes = await fetch(forecastUrl);
      const forecastData = await forecastRes.json();

      const daily = forecastData.list.filter(item => item.dt_txt.includes("12:00:00")).slice(0, 5);
      setForecast(daily);

      setSuggestions([]);

    } catch (error) {
      console.log(error);
      alert("An error occured");
    }
  }

  
  const handleInput = async (value) => {
    if (value.length < 1) {
      setSuggestions([]);
      return;
    }
    try {
      const geoUrl = `http://api.openweathermap.org/geo/1.0/direct?q=${value}&limit=5&appid=${import.meta.env.VITE_APP_ID}`;
      const res = await fetch(geoUrl);
      const data = await res.json();
      setSuggestions(data);
    } catch (error) {
      console.log(error);
    }
  }

  useEffect(() => {
    search("London");
  }, [])

  return (
    <div className='weather'>
      <div className="search-bar">
        <input
          ref={inputRef}
          type="text"
          placeholder='Enter the city name'
          onChange={(e) => handleInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              search(inputRef.current.value);
            }
          }}
        />
        <img
          src={search_icon}
          alt="search"
          onClick={() => search(inputRef.current.value)}
        />
      </div>

     
      {suggestions.length > 0 && (
        <ul className="suggestions">
          {suggestions.map((city, index) => (
            <li key={index} onClick={() => search(city.name)}>
              {city.name}, {city.country}
            </li>
          ))}
        </ul>
      )}

      <img src={weatherData?.icon} alt="" className='weather-icon' />
      <p className='temperature'>{weatherData?.temperature}°c</p>
      <p className='location'>{weatherData?.location}</p>

      <div className='weather-data'>
        <div className='col'>
          <img src={humidity_icon} alt="" />
          <div>
            <span>Humidity</span>
            <p>{weatherData?.humidity} %</p>
          </div>
        </div>
        <div className='col'>
          <img src={wind_icon} alt="" />
          <div>
            <span>Wind Speed</span>
            <p>{weatherData?.windSpeed} Km/h</p>
          </div>
        </div>
      </div>

     
      <div className='sun-data'>
        <p> Sunrise: {weatherData?.sunrise}</p>
        <p> Sunset: {weatherData?.sunset}</p>
      </div>

  
      <div className="forecast">
        <h3>5 Days Forecast</h3>
        <div className="forecast-cards">
          {forecast.map((day, index) => (
            <div className="card" key={index}>
              <p>{new Date(day.dt * 1000).toLocaleDateString()}</p>
              <p>{Math.round(day.main.temp)}°C</p>
              <p>{day.weather[0].main}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Weather
