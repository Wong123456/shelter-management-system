import { Container, Nav, Navbar, NavDropdown } from "react-bootstrap";
import { useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect, useContext } from "react";
import { AppContext } from "../App";
import logo from "../assets/pawlink-high-resolution-logo-transparent.png";

export function NavBar({userRole, ownedShelter}) {
    const hasShelter = ownedShelter !== null;
    const {path, setPath} = useContext(AppContext);
    const navigate  = useNavigate();
    const Brand = {
        owner: "Owner",
        public: "Public", 
        worker: "Worker"
    }

    function sPath(page) {
        const newPath = "/" + userRole + "/" + page;
        sessionStorage.setItem("path", newPath);
        setPath(newPath);
        navigate(newPath);
    }

    return (
        <div>
            <Navbar className="navHeight bg-primary" data-bs-theme="dark">
                <Container>
                    <Navbar.Brand className="me-5"><img src={logo} alt="logo" style={{width: '90px', height: '35px'}}/></Navbar.Brand>
                    <Navbar.Toggle aria-controls="basic-navbar-nav" />
                    <Navbar.Collapse id="basic-navbar-nav">
                      <Nav variant="underline">
                        {userRole == "owner" && (
                          <>  
                            <Nav.Link onClick={() => sPath("home")} active={path === "/owner/home"}>Home</Nav.Link>
                            <Nav.Link onClick={() => sPath("donations")} active={path === "/owner/donations"} disabled={!hasShelter}>Donations</Nav.Link>
                            <Nav.Link onClick={() => sPath("food-stock")} active={path === "/owner/food-stock"} disabled={!hasShelter}>Food Stock</Nav.Link>
                            <Nav.Link onClick={() => sPath("animal-records")} active={path === "/owner/animal-records"} disabled={!hasShelter}>Animal Records</Nav.Link>
                            <Nav.Link onClick={() => sPath("appointments")} active={path === "/owner/appointments"} disabled={!hasShelter}>Appointments</Nav.Link>
                            <Nav.Link onClick={() => sPath("manage-workers")} active={path === "/owner/manage-workers"} disabled={!hasShelter}>Manage Workers</Nav.Link>
                            <Nav.Link onClick={() => sPath("shelter-profile")} active={path === "/owner/shelter-profile"} disabled={!hasShelter}>Shelter Profile</Nav.Link>
                          </>   
                        )}
                        {userRole == "public" && (
                          <>
                            <Nav.Link onClick={() => sPath("home")} active={path === "/public/home"}>Home</Nav.Link>
                            <Nav.Link onClick={() => sPath("shelters")} active={path === "/public/shelters"}>Shelters</Nav.Link>
                          </>
                        )}
                        {userRole == "worker" && (
                          <>
                            <Nav.Link onClick={() => sPath("home")} active={path === "/worker/home"}>Home</Nav.Link>
                            <Nav.Link onClick={() => sPath("food-stock")} active={path === "/worker/food-stock"}>Food Stock</Nav.Link>
                            <Nav.Link onClick={() => sPath("appointments")} active={path === "/worker/appointments"}>Appointments</Nav.Link>
                            <Nav.Link onClick={() => sPath("animal-records")} active={path === "/worker/animal-records"}>Animal Records</Nav.Link>
                          </>
                        )}
                        <Nav.Link onClick={() => sPath("profile")} active={path === "/" + userRole + "/profile"}>Profile</Nav.Link>
                      </Nav>
                    </Navbar.Collapse>
                </Container>
            </Navbar>
        </div>
    );
}