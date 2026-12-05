
import {BrowserRouter, Routes, Route} from "react-router-dom";
import Game from "./Pages/GamePage.jsx";
import Registration from "./Pages/RegistrationPage.jsx";
import Login from "./Pages/LoginPage.jsx";
import About from "./Pages/AboutPage.jsx";
import Home from "./Pages/HomePage.jsx";

import Navbar from "./Navbar.jsx";


function App() {
    return(
        <>
            <BrowserRouter>
                <Navbar></Navbar>
                <Routes>
                    <Route path="/game" element={<Game />} />
                    <Route path="/registration" element={<Registration />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/" element={<Home />} />


                </Routes>
            </BrowserRouter>
        </>
    )
}

export default App;