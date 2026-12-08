import "./RoomServices.css";

export default function RoomServices({ services }) {
  return (
    <div className="room-services">
      <strong>Équipements :</strong>
      <ul>
        {services.map((service, index) => (
          <li key={`${service}-${index}`}>{service}</li>
        ))}
      </ul>
    </div>
  );
}
