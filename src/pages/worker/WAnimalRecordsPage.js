import { AnimalForm, AnimalList, DeleteAnimalConfirmation } from "../../components/AnimalList";
import { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import { FullPageRing } from "../../components/FullPageLoadingIcon";
import { AnimalRecordsContext } from "../../contexts/AnimalRecordsContext";

export function WAnimalRecordsPage() {
  const {shelter} = useOutletContext();
  const [registering, setRegistering] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editingAnimal, setEditingAnimal] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deletingAnimal, setDeletingAnimal] = useState(null);
  const [loading, setLoading] = useState(false);

  function handleDelete(animal) {
    setDeletingAnimal(animal);
    setDeleting(true);
  }

  useEffect(() => {
    console.log("shelter");
    console.log(shelter);
  }, [shelter]);

  const contextValue = {
    ownedShelter: shelter, // Use 'ownedShelter' as the key to match the owner's page
    registering, setRegistering,
    editing, setEditing,
    editingAnimal, setEditingAnimal,
    deleting, setDeleting,
    deletingAnimal, setDeletingAnimal,
    loading, setLoading,
    handleDelete
  };

  return (
    <AnimalRecordsContext.Provider value={contextValue}>
      <div>
        {loading && <FullPageRing />}
        <DeleteAnimalConfirmation worker={true} />
        {(registering || editing) ? 
        <AnimalForm worker={true}/> : 
        <AnimalList worker={true}/>}
      </div>
    </AnimalRecordsContext.Provider>
  );
}