<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="SkyWing - Your trusted flight booking platform. Book flights with ease and travel the world.">
    <title>SkyWing - Fly Beyond Boundaries</title>
    <link rel="stylesheet" href="css/styles.css">
</head>
<body>
    <!-- Loading Screen -->
    <div class="loading-screen">
        <div class="loading-plane">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 80" width="200" height="80">
                <!-- Main fuselage -->
                <ellipse cx="100" cy="40" rx="45" ry="8" fill="#E8E8E8" stroke="#B0B0B0" stroke-width="1"/>
                
                <!-- Nose cone -->
                <ellipse cx="55" cy="40" rx="8" ry="6" fill="#D0D0D0" stroke="#B0B0B0" stroke-width="1"/>
                <path d="M 47 40 L 55 40 L 52 35 Z" fill="#C0C0C0"/>
                
                <!-- Cockpit window -->
                <ellipse cx="65" cy="38" rx="4" ry="3" fill="#87CEEB" opacity="0.7"/>
                
                <!-- Main wings -->
                <path d="M 80 40 L 40 20 L 35 20 L 75 40 Z" fill="#D8D8D8" stroke="#A0A0A0" stroke-width="1"/>
                <path d="M 80 40 L 40 60 L 35 60 L 75 40 Z" fill="#D8D8D8" stroke="#A0A0A0" stroke-width="1"/>
                
                <!-- Tail fin -->
                <path d="M 145 40 L 155 15 L 160 15 L 150 40 Z" fill="#C8C8C8" stroke="#909090" stroke-width="1"/>
                
                <!-- Horizontal stabilizers -->
                <path d="M 145 40 L 175 35 L 180 35 L 150 40 Z" fill="#D0D0D0" stroke="#A0A0A0" stroke-width="1"/>
                <path d="M 145 40 L 175 45 L 180 45 L 150 40 Z" fill="#D0D0D0" stroke="#A0A0A0" stroke-width="1"/>
                
                <!-- Engine details -->
                <ellipse cx="90" cy="25" rx="6" ry="4" fill="#404040"/>
                <ellipse cx="90" cy="55" rx="6" ry="4" fill="#404040"/>
                
                <!-- Windows -->
                <ellipse cx="85" cy="38" rx="2" ry="1.5" fill="#87CEEB" opacity="0.6"/>
                <ellipse cx="95" cy="38" rx="2" ry="1.5" fill="#87CEEB" opacity="0.6"/>
                <ellipse cx="105" cy="38" rx="2" ry="1.5" fill="#87CEEB" opacity="0.6"/>
                <ellipse cx="115" cy="38" rx="2" ry="1.5" fill="#87CEEB" opacity="0.6"/>
            </svg>
        </div>
    </div>

    <!-- Sky Background with Animated Planes -->
    <div class="sky-background">
        <!-- Animated Clouds -->
        <div class="cloud cloud1"></div>
        <div class="cloud cloud2"></div>
        <div class="cloud cloud3"></div>
        
        <!-- Animated Planes with Country Flags -->
        <div class="plane-container plane-1">
            <div class="plane-wrapper">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 80" width="200" height="80">
                    <ellipse cx="100" cy="40" rx="45" ry="8" fill="#E8E8E8" stroke="#B0B0B0" stroke-width="1"/>
                    <ellipse cx="55" cy="40" rx="8" ry="6" fill="#D0D0D0" stroke="#B0B0B0" stroke-width="1"/>
                    <path d="M 47 40 L 55 40 L 52 35 Z" fill="#C0C0C0"/>
                    <ellipse cx="65" cy="38" rx="4" ry="3" fill="#87CEEB" opacity="0.7"/>
                    <path d="M 80 40 L 40 20 L 35 20 L 75 40 Z" fill="#D8D8D8" stroke="#A0A0A0" stroke-width="1"/>
                    <path d="M 80 40 L 40 60 L 35 60 L 75 40 Z" fill="#D8D8D8" stroke="#A0A0A0" stroke-width="1"/>
                    <path d="M 145 40 L 155 15 L 160 15 L 150 40 Z" fill="#C8C8C8" stroke="#909090" stroke-width="1"/>
                    <path d="M 145 40 L 175 35 L 180 35 L 150 40 Z" fill="#D0D0D0" stroke="#A0A0A0" stroke-width="1"/>
                    <path d="M 145 40 L 175 45 L 180 45 L 150 40 Z" fill="#D0D0D0" stroke="#A0A0A0" stroke-width="1"/>
                    <ellipse cx="90" cy="25" rx="6" ry="4" fill="#404040"/>
                    <ellipse cx="90" cy="55" rx="6" ry="4" fill="#404040"/>
                    <ellipse cx="85" cy="38" rx="2" ry="1.5" fill="#87CEEB" opacity="0.6"/>
                    <ellipse cx="95" cy="38" rx="2" ry="1.5" fill="#87CEEB" opacity="0.6"/>
                    <ellipse cx="105" cy="38" rx="2" ry="1.5" fill="#87CEEB" opacity="0.6"/>
                    <ellipse cx="115" cy="38" rx="2" ry="1.5" fill="#87CEEB" opacity="0.6"/>
                </svg>
                <div class="flag">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 20" width="30" height="20">
                        <rect width="30" height="20" fill="#B22234"/>
                        <rect y="0" width="30" height="2.3" fill="#FFFFFF"/>
                        <rect y="4.6" width="30" height="2.3" fill="#FFFFFF"/>
                        <rect y="9.2" width="30" height="2.3" fill="#FFFFFF"/>
                        <rect y="13.8" width="30" height="2.3" fill="#FFFFFF"/>
                        <rect y="17.7" width="30" height="2.3" fill="#FFFFFF"/>
                        <rect x="0" y="0" width="12" height="11.5" fill="#3C3B6E"/>
                        <circle cx="2.5" cy="2" r="0.8" fill="#FFFFFF"/>
                        <circle cx="4.5" cy="2" r="0.8" fill="#FFFFFF"/>
                        <circle cx="6.5" cy="2" r="0.8" fill="#FFFFFF"/>
                        <circle cx="8.5" cy="2" r="0.8" fill="#FFFFFF"/>
                        <circle cx="10.5" cy="2" r="0.8" fill="#FFFFFF"/>
                        <circle cx="3.5" cy="3.5" r="0.8" fill="#FFFFFF"/>
                        <circle cx="5.5" cy="3.5" r="0.8" fill="#FFFFFF"/>
                        <circle cx="7.5" cy="3.5" r="0.8" fill="#FFFFFF"/>
                        <circle cx="9.5" cy="3.5" r="0.8" fill="#FFFFFF"/>
                    </svg>
                </div>
            </div>
        </div>
        
        <div class="plane-container plane-2">
            <div class="plane-wrapper">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 80" width="200" height="80">
                    <ellipse cx="100" cy="40" rx="45" ry="8" fill="#E8E8E8" stroke="#B0B0B0" stroke-width="1"/>
                    <ellipse cx="55" cy="40" rx="8" ry="6" fill="#D0D0D0" stroke="#B0B0B0" stroke-width="1"/>
                    <path d="M 47 40 L 55 40 L 52 35 Z" fill="#C0C0C0"/>
                    <ellipse cx="65" cy="38" rx="4" ry="3" fill="#87CEEB" opacity="0.7"/>
                    <path d="M 80 40 L 40 20 L 35 20 L 75 40 Z" fill="#D8D8D8" stroke="#A0A0A0" stroke-width="1"/>
                    <path d="M 80 40 L 40 60 L 35 60 L 75 40 Z" fill="#D8D8D8" stroke="#A0A0A0" stroke-width="1"/>
                    <path d="M 145 40 L 155 15 L 160 15 L 150 40 Z" fill="#C8C8C8" stroke="#909090" stroke-width="1"/>
                    <path d="M 145 40 L 175 35 L 180 35 L 150 40 Z" fill="#D0D0D0" stroke="#A0A0A0" stroke-width="1"/>
                    <path d="M 145 40 L 175 45 L 180 45 L 150 40 Z" fill="#D0D0D0" stroke="#A0A0A0" stroke-width="1"/>
                    <ellipse cx="90" cy="25" rx="6" ry="4" fill="#404040"/>
                    <ellipse cx="90" cy="55" rx="6" ry="4" fill="#404040"/>
                    <ellipse cx="85" cy="38" rx="2" ry="1.5" fill="#87CEEB" opacity="0.6"/>
                    <ellipse cx="95" cy="38" rx="2" ry="1.5" fill="#87CEEB" opacity="0.6"/>
                    <ellipse cx="105" cy="38" rx="2" ry="1.5" fill="#87CEEB" opacity="0.6"/>
                    <ellipse cx="115" cy="38" rx="2" ry="1.5" fill="#87CEEB" opacity="0.6"/>
                </svg>
                <div class="flag">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 20" width="30" height="20">
                        <rect width="10" height="20" fill="#002654"/>
                        <rect x="10" width="10" height="20" fill="#FFFFFF"/>
                        <rect x="20" width="10" height="20" fill="#ED2939"/>
                    </svg>
                </div>
            </div>
        </div>
        
        <div class="plane-container plane-3">
            <div class="plane-wrapper">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 80" width="200" height="80">
                    <ellipse cx="100" cy="40" rx="45" ry="8" fill="#E8E8E8" stroke="#B0B0B0" stroke-width="1"/>
                    <ellipse cx="55" cy="40" rx="8" ry="6" fill="#D0D0D0" stroke="#B0B0B0" stroke-width="1"/>
                    <path d="M 47 40 L 55 40 L 52 35 Z" fill="#C0C0C0"/>
                    <ellipse cx="65" cy="38" rx="4" ry="3" fill="#87CEEB" opacity="0.7"/>
                    <path d="M 80 40 L 40 20 L 35 20 L 75 40 Z" fill="#D8D8D8" stroke="#A0A0A0" stroke-width="1"/>
                    <path d="M 80 40 L 40 60 L 35 60 L 75 40 Z" fill="#D8D8D8" stroke="#A0A0A0" stroke-width="1"/>
                    <path d="M 145 40 L 155 15 L 160 15 L 150 40 Z" fill="#C8C8C8" stroke="#909090" stroke-width="1"/>
                    <path d="M 145 40 L 175 35 L 180 35 L 150 40 Z" fill="#D0D0D0" stroke="#A0A0A0" stroke-width="1"/>
                    <path d="M 145 40 L 175 45 L 180 45 L 150 40 Z" fill="#D0D0D0" stroke="#A0A0A0" stroke-width="1"/>
                    <ellipse cx="90" cy="25" rx="6" ry="4" fill="#404040"/>
                    <ellipse cx="90" cy="55" rx="6" ry="4" fill="#404040"/>
                    <ellipse cx="85" cy="38" rx="2" ry="1.5" fill="#87CEEB" opacity="0.6"/>
                    <ellipse cx="95" cy="38" rx="2" ry="1.5" fill="#87CEEB" opacity="0.6"/>
                    <ellipse cx="105" cy="38" rx="2" ry="1.5" fill="#87CEEB" opacity="0.6"/>
                    <ellipse cx="115" cy="38" rx="2" ry="1.5" fill="#87CEEB" opacity="0.6"/>
                </svg>
                <div class="flag">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 20" width="30" height="20">
                        <rect width="30" height="20" fill="#FFFFFF"/>
                        <circle cx="15" cy="10" r="6" fill="#BC002D"/>
                    </svg>
                </div>
            </div>
        </div>
        
        <div class="plane-container plane-4">
            <div class="plane-wrapper">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 80" width="200" height="80">
                    <ellipse cx="100" cy="40" rx="45" ry="8" fill="#E8E8E8" stroke="#B0B0B0" stroke-width="1"/>
                    <ellipse cx="55" cy="40" rx="8" ry="6" fill="#D0D0D0" stroke="#B0B0B0" stroke-width="1"/>
                    <path d="M 47 40 L 55 40 L 52 35 Z" fill="#C0C0C0"/>
                    <ellipse cx="65" cy="38" rx="4" ry="3" fill="#87CEEB" opacity="0.7"/>
                    <path d="M 80 40 L 40 20 L 35 20 L 75 40 Z" fill="#D8D8D8" stroke="#A0A0A0" stroke-width="1"/>
                    <path d="M 80 40 L 40 60 L 35 60 L 75 40 Z" fill="#D8D8D8" stroke="#A0A0A0" stroke-width="1"/>
                    <path d="M 145 40 L 155 15 L 160 15 L 150 40 Z" fill="#C8C8C8" stroke="#909090" stroke-width="1"/>
                    <path d="M 145 40 L 175 35 L 180 35 L 150 40 Z" fill="#D0D0D0" stroke="#A0A0A0" stroke-width="1"/>
                    <path d="M 145 40 L 175 45 L 180 45 L 150 40 Z" fill="#D0D0D0" stroke="#A0A0A0" stroke-width="1"/>
                    <ellipse cx="90" cy="25" rx="6" ry="4" fill="#404040"/>
                    <ellipse cx="90" cy="55" rx="6" ry="4" fill="#404040"/>
                    <ellipse cx="85" cy="38" rx="2" ry="1.5" fill="#87CEEB" opacity="0.6"/>
                    <ellipse cx="95" cy="38" rx="2" ry="1.5" fill="#87CEEB" opacity="0.6"/>
                    <ellipse cx="105" cy="38" rx="2" ry="1.5" fill="#87CEEB" opacity="0.6"/>
                    <ellipse cx="115" cy="38" rx="2" ry="1.5" fill="#87CEEB" opacity="0.6"/>
                </svg>
                <div class="flag">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 20" width="30" height="20">
                        <rect width="30" height="20" fill="#012169"/>
                        <path d="M 0 0 L 30 20 M 30 0 L 0 20" stroke="#FFFFFF" stroke-width="2.5"/>
                        <path d="M 0 10 L 30 10 M 15 0 L 15 20" stroke="#FFFFFF" stroke-width="3.5"/>
                        <path d="M 0 0 L 30 20 M 30 0 L 0 20" stroke="#C8102E" stroke-width="1.5"/>
                        <path d="M 0 10 L 30 10 M 15 0 L 15 20" stroke="#C8102E" stroke-width="2"/>
                    </svg>
                </div>
            </div>
        </div>
        
        <div class="plane-container plane-5">
            <div class="plane-wrapper">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 80" width="200" height="80">
                    <ellipse cx="100" cy="40" rx="45" ry="8" fill="#E8E8E8" stroke="#B0B0B0" stroke-width="1"/>
                    <ellipse cx="55" cy="40" rx="8" ry="6" fill="#D0D0D0" stroke="#B0B0B0" stroke-width="1"/>
                    <path d="M 47 40 L 55 40 L 52 35 Z" fill="#C0C0C0"/>
                    <ellipse cx="65" cy="38" rx="4" ry="3" fill="#87CEEB" opacity="0.7"/>
                    <path d="M 80 40 L 40 20 L 35 20 L 75 40 Z" fill="#D8D8D8" stroke="#A0A0A0" stroke-width="1"/>
                    <path d="M 80 40 L 40 60 L 35 60 L 75 40 Z" fill="#D8D8D8" stroke="#A0A0A0" stroke-width="1"/>
                    <path d="M 145 40 L 155 15 L 160 15 L 150 40 Z" fill="#C8C8C8" stroke="#909090" stroke-width="1"/>
                    <path d="M 145 40 L 175 35 L 180 35 L 150 40 Z" fill="#D0D0D0" stroke="#A0A0A0" stroke-width="1"/>
                    <path d="M 145 40 L 175 45 L 180 45 L 150 40 Z" fill="#D0D0D0" stroke="#A0A0A0" stroke-width="1"/>
                    <ellipse cx="90" cy="25" rx="6" ry="4" fill="#404040"/>
                    <ellipse cx="90" cy="55" rx="6" ry="4" fill="#404040"/>
                    <ellipse cx="85" cy="38" rx="2" ry="1.5" fill="#87CEEB" opacity="0.6"/>
                    <ellipse cx="95" cy="38" rx="2" ry="1.5" fill="#87CEEB" opacity="0.6"/>
                    <ellipse cx="105" cy="38" rx="2" ry="1.5" fill="#87CEEB" opacity="0.6"/>
                    <ellipse cx="115" cy="38" rx="2" ry="1.5" fill="#87CEEB" opacity="0.6"/>
                </svg>
                <div class="flag">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 20" width="30" height="20">
                        <rect width="30" height="6.67" fill="#000000"/>
                        <rect y="6.67" width="30" height="6.67" fill="#DD0000"/>
                        <rect y="13.34" width="30" height="6.66" fill="#FFCE00"/>
                    </svg>
                </div>
            </div>
        </div>
    </div>

    <!-- Header Navigation -->
    <header>
        <nav>
            <div class="logo">✈️ SkyWing</div>
            <ul class="nav-links">
                <li><a href="#home">Home</a></li>
                <li><a href="#features">Features</a></li>
                <li><a href="#about">About</a></li>
                <li><a href="pages/register.html">Register</a></li>
                <li><a href="pages/login.html">Login</a></li>
            </ul>
            <button class="theme-toggle">🌙 Dark Mode</button>
        </nav>
    </header>

