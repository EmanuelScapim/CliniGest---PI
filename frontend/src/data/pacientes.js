const STORAGE_KEY = 'clinigest.pacientes';

export function getPacientes() {
  const savedPacientes = window.localStorage.getItem(STORAGE_KEY);
  if (!savedPacientes) {
    return [];
  }

  const pacientes = JSON.parse(savedPacientes);
  if (!Array.isArray(pacientes)) {
    throw new Error('Os dados salvos dos pacientes estão em um formato inválido.');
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
    0
  ) + 1;
  const paciente = {
    id: String(proximoId).padStart(4, '0'),
    ...dadosPaciente,
  };

  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify([...pacientes, paciente])
  );

  return paciente;
}
