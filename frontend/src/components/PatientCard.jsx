import { BiDotsHorizontalRounded } from 'react-icons/bi';
import Checkbox from './inputs/Checkbox';
import MiniButtonType2 from './buttons/MiniButtonType2';
import AvatarPlaceholder from './AvatarPlaceholder';
import styles from './PatientCard.module.css';

export default function PatientCard({
  patient,
  onEdit,
  selected = false,
  onSelectionChange,
}) {
  const birthdate = patient.nascimento
    ? patient.nascimento.split('-').reverse().join('/')
    : '—';

  return (
    <article className={styles.card}>
      <Checkbox
        name="paciente"
        id={`paciente-${patient.id}`}
        className={styles.checkbox}
        checked={selected}
        aria-label={`Selecionar ${patient.nome}`}
        onChange={(event) => onSelectionChange(patient.id, event.target.checked)}
      />
      <span className={styles.code}>{patient.id}</span>
      <div className={styles.avatar}>
        {patient.foto ? (
          <img src={patient.foto} alt="" />
        ) : (
          <AvatarPlaceholder width="100%" height="100%" />
        )}
      </div>
      <p className={styles.name} title={patient.nome}>{patient.nome}</p>
      <p className={styles.birthdate}>{birthdate}</p>
      <p className={styles.address} title={patient.endereco}>
        {patient.endereco || '—'}
      </p>
      <p className={styles.dentist}>{patient.dentista || 'Nenhum'}</p>
      <MiniButtonType2
        type="button"
        className={styles.options}
        aria-label={`Editar ${patient.nome}`}
        onClick={() => onEdit(patient)}
      >
        <BiDotsHorizontalRounded aria-hidden="true" />
      </MiniButtonType2>
    </article>
  );
}
