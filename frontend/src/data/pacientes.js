import pacientesDemonstracao from './pacientesDemonstracao.js';

const STORAGE_KEY = 'clinigest.pacientes';
const ID_VERSION_KEY = 'clinigest.pacientes.idVersion';
const EXCLUDED_DEMO_PATIENTS_KEY = 'clinigest.pacientes.demoExcluidos';
const DEMO_PATIENT_COUNT = pacientesDemonstracao.length;
const ID_VERSION = String(DEMO_PATIENT_COUNT);

export function getPacientesDemonstracaoExcluidos() {
  const savedIds = window.localStorage.getItem(EXCLUDED_DEMO_PATIENTS_KEY);
  if (!savedIds) {
    return [];
  }

  const ids = JSON.parse(savedIds);
  if (!Array.isArray(ids) || !ids.every((id) => typeof id === 'string')) {
    throw new Error('Os dados dos pacientes de demonstração excluídos são inválidos.');
  }

  const demoPatientIds = new Set(pacientesDemonstracao.map(({ id }) => id));
  return [...new Set(ids.filter((id) => demoPatientIds.has(id)))];
}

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

export function excluirPacientes(idsParaExcluir) {
  if (!Array.isArray(idsParaExcluir) || !idsParaExcluir.every((id) => typeof id === 'string')) {
    throw new Error('A lista de IDs de pacientes para excluir é inválida.');
  }

  const idsExclusao = new Set(idsParaExcluir);
  const pacientesAtualizados = getPacientes().filter(
    (paciente) => !idsExclusao.has(paciente.id)
  );
  const pacientesDemoExcluidos = new Set(getPacientesDemonstracaoExcluidos());
  const idsDemo = new Set(pacientesDemonstracao.map(({ id }) => id));

  idsExclusao.forEach((id) => {
    if (idsDemo.has(id)) {
      pacientesDemoExcluidos.add(id);
    }
  });

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(pacientesAtualizados));
  window.localStorage.setItem(
    EXCLUDED_DEMO_PATIENTS_KEY,
    JSON.stringify([...pacientesDemoExcluidos])
  );

  return {
    pacientes: pacientesAtualizados,
    pacientesDemonstracaoExcluidos: [...pacientesDemoExcluidos],
  };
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
