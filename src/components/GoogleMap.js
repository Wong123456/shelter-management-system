import '../assets/styles/shelter.css'
import { AdvancedMarker, APIProvider, Map, Pin, InfoWindow, useMap } from '@vis.gl/react-google-maps';
import { Shelter } from '../services/firebase/shelterDb';
import { useState, useEffect, useCallback, useContext } from 'react';
import { Card, CloseButton, Collapse, Container, Offcanvas } from 'react-bootstrap';
import { shelterPageContext } from '../pages/public/VIewShelterPage';
import { TailChase } from 'ldrs/react';

function Markers({ locations }) {
  const [infoLocation, setInfoLocation] = useState(null);
  const {mapCenter, setFocusInShelterList} = useContext(shelterPageContext);
  const mapRef = useMap();

  function handleClick(shelter) {
    setInfoLocation(shelter);
    setFocusInShelterList(shelter);
  }
  useEffect(() => {
    if (mapCenter) {
      setInfoLocation(mapCenter);
      mapRef.panTo(mapCenter.position);
    }
  }, [mapCenter])

  return (
    <>
      {locations.map(loc => (
        <AdvancedMarker clickable onClick={() => handleClick(loc)} key={loc.name} position={loc.position}>
          <Pin background="red" />
        </AdvancedMarker>
      ))}
      {infoLocation !== null && (
        <InfoWindow onClose={() => setInfoLocation(null)} headerContent={(<h4>{infoLocation.name}</h4>)}
        position={infoLocation.position} pixelOffset={[0, -40]}>
          <div>{infoLocation.description || "-"}</div>
        </InfoWindow>
       )}
    </>
  );
}


function UserPosMarker({location}) {
  const mapRef = useMap();
  useEffect(() => {
    if (location) {
      mapRef.panTo(location);
    }
  }, [location])
  return (
    <AdvancedMarker position={location} >
      <Pin background={"pink"} />
    </AdvancedMarker>
  );
}

export function PublicGoogleMap() {
    const {shelters} = useContext(shelterPageContext);
    // const [shelters, setShelters] = useState(undefined);
    const [userPos, setUserPos] = useState({ lat: 3.1319, lng: 101.6841 })

    function handleLocationError() {
      console.log("Cannot retrieve user location")
      // Show modal
    }

    useEffect(() => console.log(userPos), [userPos]);

    function retrieveUserPos() {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {setUserPos({lat: position.coords.latitude, lng: position.coords.longitude})},
          () => handleLocationError(),
          {enableHighAccuracy: true, maximumAge: 0, timeout: 100000000}
        );
      }
      else {
        handleLocationError();
      }
    }

    useEffect(() => {
        retrieveUserPos();
    }, [])

    if (shelters !== undefined) {
        return (
        <APIProvider apiKey='AIzaSyAQN8RidEm50gcSSRcnAekBYC1dFUGqb0w'>
            <div className='map'>
                <Map mapId="69343bdb5568ac0f6300a7bf" defaultZoom={13} defaultCenter={userPos}>
                    <Markers locations={shelters}/>
                    <UserPosMarker location={userPos}/>
                </Map>
            </div>
        </APIProvider>
        );
    }
}

export function OwnerGoogleMap({latLng, setLatLng, profile = false}) {

  const handleClick = useCallback((event) => {
    const latLng = event.detail.latLng;
    setLatLng({lat: latLng.lat, lng:latLng.lng})
  });

  return (
    <APIProvider apiKey='AIzaSyAQN8RidEm50gcSSRcnAekBYC1dFUGqb0w'>
        <div className={profile ? 'map-in-profile mx-auto mt-3' : 'map mx-auto mt-5'}>
            <Map mapId="69343bdb5568ac0f6300a7bf" defaultZoom={13} defaultCenter={{ lat: 3.1319, lng: 101.6841 }} 
            onClick={handleClick}>
              {latLng && <AdvancedMarker position={latLng} />}
            </Map>
        </div>
    </APIProvider>
    );
}
