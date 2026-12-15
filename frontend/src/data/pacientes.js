import pacientesDemonstracao from './pacientesDemonstracao.js';

const STORAGE_KEY = 'clinigest.pacientes';
const ID_VERSION_KEY = 'clinigest.pacientes.idVersion';
const DEMO_PATIENT_COUNT = pacientesDemonstracao.length;
const ID_VERSION = String(DEMO_PATIENT_COUNT);

export function getPacientes() {
  const savedPacientes = window.localStorage.getItem(STORAGE_KEY);
  if (!savedPacientes) {
    return [];
  }

  const pacientes = JSON.parse(savedPacientes);
  if (!Array.isArray(pacientes)) {
    throw new Error('Os dados salvos dos pacientes estão em um formato inválido.');
  }

  if (window.localStorage.getItem(ID_VERSION_KEY) !== ID_VERSION) {
    const pacientesMigrados = pacientes.map((paciente, index) => ({
      ...paciente,
      id: String(DEMO_PATIENT_COUNT + index + 1).padStart(4, '0'),
    }));
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(pacientesMigrados));
    window.localStorage.setItem(ID_VERSION_KEY, ID_VERSION);
    return pacientesMigrados;
  }

  return pacientes;
}

export function salvarPaciente(dadosPaciente, idPaciente) {
  const pacientes = getPacientes();
  if (idPaciente) {
    const pacienteExistente = pacientes.findIndex(
      (paciente) => paciente.id === idPaciente
    );
    const pacienteAtualizado = {
      ...(pacienteExistente === -1 ? {} : pacientes[pacienteExistente]),
      ...dadosPaciente,
      id: idPaciente,
    };

    if (pacienteExistente === -1) {
      pacientes.push(pacienteAtualizado);
    } else {
      pacientes[pacienteExistente] = pacienteAtualizado;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(pacientes));
    return pacienteAtualizado;
  }

  const proximoId = pacientes.reduce(
    (maiorId, paciente) => Math.max(maiorId, Number(paciente.id) || 0),
    DEMO_PATIENT_COUNT
  ) + 1;
  const paciente = {
    id: String(proximoId).padStart(4, '0'),
    ...dadosPaciente,
    createdAt: new Date().toISOString(),
  };

  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify([...pacientes, paciente])
  );

  return paciente;
}
