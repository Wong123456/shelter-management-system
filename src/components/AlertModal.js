import { Modal, Button } from "react-bootstrap";

export function AlertModal({show, onHide, title, message, confirm, onConfirm, onClose}) {
  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <p>{message}</p>
      </Modal.Body>
      <Modal.Footer>
        {confirm && (
          <Button variant="danger" onClick={onConfirm}>Confirm</Button>
        )}
        <Button variant="secondary" onClick={onClose || onHide}>Close</Button>
      </Modal.Footer>
    </Modal>
  )
}