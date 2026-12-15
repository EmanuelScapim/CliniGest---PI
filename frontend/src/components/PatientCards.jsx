import PatientCard from './PatientCard';

export default function PatientCards({
  patients = [],
  onEdit,
  selectedPatientIds = new Set(),
  onSelectionChange,
}) {
  return patients.map((patient) => (
    <PatientCard
      key={patient.id}
      patient={patient}
      onEdit={onEdit}
      selected={selectedPatientIds.has(patient.id)}
      onSelectionChange={onSelectionChange}
    />
  ));
}
