import { Button } from "react-bootstrap";
import { PublicGoogleMap } from "../../components/GoogleMap";
import { LuArrowRightFromLine } from "react-icons/lu";
import { useState, useEffect, createContext } from "react";
import { ShelterList, ShelterDetails, ShelterExpensesCard } from "../../components/ShelterList";
import { Shelter } from "../../services/firebase/shelterDb";
import { useMap } from "@vis.gl/react-google-maps";
import { AnimalCard } from "../../components/AnimalList";
import { useLocation, useOutletContext } from "react-router-dom";

export const shelterPageContext = createContext(null);

export function ViewShelterPage() {
    const {user} = useOutletContext();
    const shelterToFocus = useLocation().state || null;
    console.log("shelterToFocus", shelterToFocus);
    const [shelters, setShelters] = useState([]);
    const [showList, setShowList] = useState(false);
    const [btnClassName, setBtnClassName] = useState("d-block");
    const [selShelter, setSelShelter] = useState(null);
    const [mapCenter, setMapCenter] = useState(null);
    const [focusInShelterList, setFocusInShelterList] = useState(null);
    const [mapRef, setMapRef] = useState(null);
    const [showAnimalCard, setShowAnimalCard] = useState(false);
    const [showingAnimal, setShowingAnimal] = useState(null);
    const [showShelterExpensesModal, setShowShelterExpensesModal] = useState(false);
    const [reload, setReload] = useState(0);

    function handleShowList() {
        setShowList(true);
        showButton();
    }

    function handleHideList() {
        setShowList(false);
        setFocusInShelterList(null);
        hideButton();
    }

    function showButton() {
        setBtnClassName("d-none");
    }

    function hideButton() {
        setBtnClassName("d-block");
    }

    //handle animation to center the marker on the map
    function handleMapCenter(shelter) {
      setTimeout(() => {
        if (mapRef) {
            mapRef.panTo(shelter.position);
        }
        setMapCenter(shelter);
        console.log("mapCenter", shelter);
        setSelShelter(null);
        setShowingAnimal(null);
        setShowAnimalCard(false);
      }, 500);
    }

    function handleShowAnimalCard(animal) {
      setShowAnimalCard(true);
      setShowingAnimal(animal);
      if (showShelterExpensesModal) {
        setShowShelterExpensesModal(false);
      }
    }

    function handleShowExpensesModal() {
      setShowShelterExpensesModal(true);
      if (showAnimalCard || showingAnimal !== null) {
        setShowAnimalCard(false);
        setShowingAnimal(null);
      }
    }

    useEffect(() => {
      if (shelterToFocus) {
        handleMapCenter(shelterToFocus);
      }
    }, [shelterToFocus])

    useEffect(() => {
      if (mapRef) {
        console.log("mapRef", mapRef);
      }
    }, [mapRef])

    useEffect(() => {
      if (mapCenter && mapRef) {
        mapRef.panTo(mapCenter.position);
      }
    }, [mapCenter, mapRef])

    useEffect(() => {
      async function fetchShelters() {
          const result = await Shelter.getAllShelters();
          if (selShelter) {
            const updatedShelter = result.find(shelter => shelter.id === selShelter.id);
            setSelShelter(updatedShelter);
            console.log("updated selShelter", updatedShelter);
          }
          setShelters(result);
      }
      fetchShelters();

    }, [reload])

    useEffect(() => {
      if (focusInShelterList) {
        handleShowList();
      }
    }, [focusInShelterList])

    return (
      <shelterPageContext.Provider value={{selShelter, setSelShelter, showList, setShowList, handleHide: handleHideList, shelters, handleMapCenter, mapCenter,
        setFocusInShelterList, focusInShelterList, setMapRef, showAnimalCard, setShowAnimalCard, handleShowAnimalCard, user, showShelterExpensesModal, setShowShelterExpensesModal, 
        handleShowExpensesModal, reload, setReload
      }}>
        <div className="shelter-page">
            <div className="float d-flex">
                <ShelterList showList={showList} handleHide={handleHideList} shelters={shelters} setSelShelter={setSelShelter}/>
                <ShelterDetails shelter={selShelter} setSelShelter={setSelShelter}/>
                {showAnimalCard && (
                  <div className="my-auto ms-4">
                  <AnimalCard animal={showingAnimal} publicView={true} setShowAnimalCard={setShowAnimalCard} shelter={selShelter}/>
                  </div>
                )}
                {showShelterExpensesModal && (
                  <div className="my-auto ms-4">
                    <ShelterExpensesCard/>
                  </div>
                )}
            </div>
            <div className="button-container">
                <Button className={btnClassName + " show-list-button"} onClick={handleShowList}>
                    <LuArrowRightFromLine size={35}/>
                </Button>
            </div>
            <PublicGoogleMap/>
        </div>
      </shelterPageContext.Provider>
    );
}