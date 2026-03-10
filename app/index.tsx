import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Image,
  Modal,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface WeatherData {
  name: string;
  sys: {
    country: string;
  };
  weather: {
    main: string;
    description: string;
  }[];
  main: {
    temp: number;
    feels_like: number;
    humidity: number;
  };
  wind: {
    speed: number;
  };
  dt: number;
}

export default function App() {
  const [location, setLocation] = useState<string>("New York");
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [unit, setUnit] = useState<"metric" | "imperial">("metric");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);
  const [showModal, setShowModal] = useState<boolean>(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateYAnim = useRef(new Animated.Value(20)).current;

  const API_KEY = "apikey"; // Replace with your OpenWeatherMap API key
  const unitSymbol = unit === "metric" ? "°C" : "°F";

  const fetchWeather = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${location}&appid=${API_KEY}&units=${unit}`
      );
      const data = await res.json();

      if (res.ok) {
        setTimeout(() => {
          setWeatherData(data);
          Animated.parallel([
            Animated.timing(fadeAnim, {
              toValue: 1,
              duration: 500,
              useNativeDriver: true,
            }),
            Animated.timing(translateYAnim, {
              toValue: 0,
              duration: 500,
              useNativeDriver: true,
            }),
          ]).start();
        }, 200);
      } else {
        setError(data.message || "Error fetching weather");
        setWeatherData(null);
      }
    } catch (err) {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather();
  }, [unit]);

  const handleSearch = () => {
    if (!location.trim()) {
      setError("Please enter a city name.");
      return;
    }
    fadeAnim.setValue(0);
    translateYAnim.setValue(20);
    setError(null);
    fetchWeather();
  };

  const toggleUnit = () => {
    setUnit(unit === "metric" ? "imperial" : "metric");
  };

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getWeatherIcon = (type: string) => {
    const icons: Record<string, string> = {
      Clear: "☀️",
      Clouds: "☁️",
      Rain: "🌧️",
      Snow: "❄️",
      Thunderstorm: "⛈️",
      Drizzle: "🌦️",
      Mist: "🌫️",
      Smoke: "🌫️",
      Haze: "🌫️",
      Dust: "🌫️",
      Fog: "🌫️",
      Sand: "🌫️",
      Ash: "🌫️",
      Squall: "🌬️",
      Tornado: "🌪️",
    };
    return icons[type] || "🌈";
  };

  // Theme-based styles
  const containerStyle = isDarkMode
    ? styles.darkContainer
    : styles.lightContainer;
  const textStyle = isDarkMode ? styles.darkText : styles.lightText;
  const inputStyle = isDarkMode ? styles.darkInput : styles.lightInput;
  const buttonStyle = isDarkMode ? styles.darkButton : styles.lightButton;
  const cardStyle = isDarkMode ? styles.darkCard : styles.lightCard;
  const modalStyle = isDarkMode ? styles.darkModal : styles.lightModal;

  return (
    <View style={[styles.container, containerStyle]}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} />

      {/* Theme Toggle Button */}
      <TouchableOpacity
        onPress={() => setIsDarkMode(!isDarkMode)}
        style={styles.themeButton}
      >
        <Text style={styles.themeIcon}>{isDarkMode ? "🌞" : "🌙"}</Text>
      </TouchableOpacity>

      {/* Title */}
      <Text style={[styles.title, textStyle]}>WeatherWise</Text>

      {/* Search Box */}
      <View style={styles.searchContainer}>
        <TextInput
          value={location}
          onChangeText={setLocation}
          placeholder="Enter city"
          placeholderTextColor={isDarkMode ? "#aaa" : "#777"}
          style={[styles.input, inputStyle]}
          onSubmitEditing={handleSearch}
        />
        <TouchableOpacity
          onPress={handleSearch}
          disabled={loading}
          style={[
            styles.searchButton,
            buttonStyle,
            loading && styles.disabledButton,
          ]}
        >
          {loading ? (
            <ActivityIndicator color={isDarkMode ? "#fff" : "#fff"} />
          ) : (
            <Text style={styles.buttonText}>Search</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Error Message */}
      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* Weather Card */}
      {weatherData && !loading && (
        <Animated.View
          style={[
            styles.weatherCard,
            cardStyle,
            {
              opacity: fadeAnim,
              transform: [{ translateY: translateYAnim }],
            },
          ]}
        >
          <Text style={[styles.locationText, textStyle]}>
            {weatherData.name}, {weatherData.sys.country}
          </Text>
          <Text style={[styles.dateText, textStyle]}>
            {new Date().toLocaleDateString()}
          </Text>
          <Text style={styles.weatherIcon}>
            {getWeatherIcon(weatherData.weather[0].main)}
          </Text>
          <Text style={[styles.temperatureText, textStyle]}>
            {Math.round(weatherData.main.temp)}
            {unitSymbol}
          </Text>
          <Text style={[styles.descriptionText, textStyle]}>
            {weatherData.weather[0].description}
          </Text>

          <View style={styles.detailsContainer}>
            <Text style={textStyle}>
              Feels Like: {Math.round(weatherData.main.feels_like)}
              {unitSymbol}
            </Text>
            <Text style={textStyle}>
              Humidity: {weatherData.main.humidity}%
            </Text>
            <Text style={textStyle}>
              Wind: {weatherData.wind.speed} {unit === "metric" ? "m/s" : "mph"}
            </Text>
            <Text style={textStyle}>
              Updated: {formatTimestamp(weatherData.dt)}
            </Text>
          </View>

          <TouchableOpacity
            onPress={toggleUnit}
            style={[styles.unitButton, buttonStyle]}
          >
            <Text style={styles.buttonText}>
              Switch to {unit === "metric" ? "Fahrenheit" : "Celsius"}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      )}

      {/* About Button */}
      <TouchableOpacity
        style={[
          styles.aboutButton,
          isDarkMode ? styles.darkAboutButton : styles.lightAboutButton,
        ]}
        onPress={() => setShowModal(true)}
      >
        <Text style={styles.aboutIcon}>?</Text>
      </TouchableOpacity>

      {/* About Modal */}
      <Modal
        visible={showModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowModal(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setShowModal(false)}
        >
          <View style={styles.modalInnerContainer}>
            <Pressable
              style={[styles.modalContent, modalStyle]}
              onPress={(e) => e.stopPropagation()}
            >
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setShowModal(false)}
              >
                <Text style={[textStyle, styles.closeButtonText]}>×</Text>
              </TouchableOpacity>

              {/* Developer Profile Section */}
              <View style={styles.profileContainer}>
                <Image
                  source={{
                    uri: "https://res.cloudinary.com/doxgutilx/image/upload/v1750386103/images/lmhvfsjvenb6m3kuoc70.jpg",
                  }}
                  style={styles.profileImage}
                  resizeMode="contain"
                />
                <View style={styles.profileInfo}>
                  <Text style={[styles.modalTitle, textStyle]}>About Me</Text>
                  <Text style={[styles.developerText, textStyle]}>
                    Name: MD Faisal Hossain
                  </Text>
                  <Text style={[styles.developerText, textStyle]}>
                    Roll: 667995
                  </Text>
                  <Text style={[styles.developerText, textStyle]}>
                    ID: 2170066122
                  </Text>
                </View>
              </View>

              <Text style={[styles.modalText, textStyle]}>
                WeatherWise provides real-time weather updates powered by
                OpenWeatherMap. Easily search for any city, toggle between
                Celsius and Fahrenheit, and view detailed forecasts.
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    paddingTop:
      Platform.OS === "android" ? (StatusBar.currentHeight as number) + 16 : 16,
  },
  darkContainer: {
    backgroundColor: "#0f172a",
  },
  lightContainer: {
    backgroundColor: "#f0f9ff",
  },
  themeButton: {
    alignSelf: "flex-end",
    padding: 10,
    marginBottom: 16,
  },
  themeIcon: {
    fontSize: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 24,
    textAlign: "center",
  },
  searchContainer: {
    flexDirection: "row",
    marginBottom: 16,
  },
  input: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    marginRight: 8,
    fontSize: 16,
    borderWidth: 1,
  },
  darkInput: {
    backgroundColor: "#1e293b",
    color: "#fff",
    borderColor: "#334155",
  },
  lightInput: {
    backgroundColor: "#ffffff",
    color: "#1e293b",
    borderColor: "#cbd5e1",
  },
  searchButton: {
    padding: 12,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    minWidth: 80,
  },
  darkButton: {
    backgroundColor: "#3b82f6",
  },
  lightButton: {
    backgroundColor: "#1d4ed8",
  },
  disabledButton: {
    backgroundColor: "#64748b",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "500",
  },
  errorContainer: {
    padding: 12,
    backgroundColor: "rgba(220, 38, 38, 0.2)",
    borderColor: "#dc2626",
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 16,
  },
  errorText: {
    color: "#fee2e2",
    textAlign: "center",
  },
  weatherCard: {
    borderRadius: 16,
    padding: 24,
    marginTop: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  darkCard: {
    backgroundColor: "#1e293b",
  },
  lightCard: {
    backgroundColor: "#ffffff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  locationText: {
    fontSize: 24,
    fontWeight: "600",
  },
  dateText: {
    opacity: 0.7,
    marginBottom: 8,
  },
  weatherIcon: {
    fontSize: 64,
    textAlign: "center",
    marginVertical: 16,
  },
  temperatureText: {
    fontSize: 48,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 4,
  },
  descriptionText: {
    fontSize: 18,
    textAlign: "center",
    marginBottom: 24,
    textTransform: "capitalize",
  },
  detailsContainer: {
    marginBottom: 16,
    gap: 8,
  },
  unitButton: {
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  aboutButton: {
    position: "absolute",
    bottom: 24,
    right: 24,
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  darkAboutButton: {
    backgroundColor: "#3b82f6",
  },
  lightAboutButton: {
    backgroundColor: "#1d4ed8",
  },
  aboutIcon: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "bold",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalInnerContainer: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  modalContent: {
    width: "85%",
    borderRadius: 16,
    padding: 24,
  },
  darkModal: {
    backgroundColor: "#1e293b",
  },
  lightModal: {
    backgroundColor: "#ffffff",
  },
  closeButton: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.1)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  closeButtonText: {
    fontSize: 24,
    fontWeight: "bold",
    lineHeight: 26,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 8,
    marginTop: 8,
  },
  modalText: {
    marginBottom: 16,
    lineHeight: 22,
    fontSize: 15,
  },
  footerText: {
    fontSize: 14,
    opacity: 0.7,
  },
  darkText: {
    color: "#fff",
  },
  lightText: {
    color: "#1e293b",
  },
  // Developer Profile Styles
  profileContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    marginTop: 10,
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginRight: 16,
    backgroundColor: "#e2e8f0",
  },
  profileInfo: {
    flex: 1,
  },
  developerText: {
    fontSize: 16,
    marginVertical: 2,
  },
});
