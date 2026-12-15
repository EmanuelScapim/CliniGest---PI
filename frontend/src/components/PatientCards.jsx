import PatientCard from './PatientCard';

export default function PatientCards({ patients = [], onEdit }) {
  return patients.map((patient) => (
    <PatientCard
      key={patient.id}
      patient={patient}
      onEdit={onEdit}
    />
  ));
}
