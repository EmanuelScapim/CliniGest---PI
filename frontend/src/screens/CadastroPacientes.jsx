import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import styles from './css/CadastroPacientes.module.css';
import './css/General.css';
import Input from '../components/inputs/Input';
import MiniButtonType1 from '../components/buttons/MiniButtonType1';
import MiniButtonType2 from '../components/buttons/MiniButtonType2';
import AvatarPlaceholder from '../components/AvatarPlaceholder';
import { salvarPaciente } from '../data/pacientes';
import { dentistasDisponiveis } from '../data/pacientesDemonstracao.js';
import { BiChevronDown, BiPlus, BiSave, BiX } from 'react-icons/bi';

// import saveIcon from '../img/Save.svg';
// import vectorIcon from '../img/Vector.svg';
// import pessoaIcon from '../img/pessoa.svg';
// import plusIcon from '../img/plus.svg';

export default function CadastroPaciente() {
  const photoInputRef = useRef(null);
  const formRef = useRef(null);
  const navigate = useNavigate();
  const { state } = useLocation();
  const pacienteEmEdicao = state?.paciente;
  const dentistaAtual = pacienteEmEdicao?.dentista || '';
  const opcoesDentistas = [...new Set([
    ...dentistasDisponiveis,
    ...(dentistaAtual ? [dentistaAtual] : []),
  ])];
  const [validationMessage, setValidationMessage] = useState('');
  const [selectedPhotoName, setSelectedPhotoName] = useState(
    pacienteEmEdicao?.foto ? 'Foto atual' : ''
  );
  const [photoPreview, setPhotoPreview] = useState(pacienteEmEdicao?.foto || '');
  const photoPreviewUrlRef = useRef('');

  useEffect(() => () => {
    if (photoPreviewUrlRef.current) {
      URL.revokeObjectURL(photoPreviewUrlRef.current);
    }
  }, []);

  const enderecoSalvoParts = pacienteEmEdicao?.endereco
    ? pacienteEmEdicao.endereco.split(' - ')
    : [];
  const cepSalvo = pacienteEmEdicao?.cep
    || (/^\d{5}-?\d{3}$/.test(enderecoSalvoParts.at(-1) || '')
      ? enderecoSalvoParts.pop()
      : '');
  const cidadeEstadoSalvos = pacienteEmEdicao?.cidade
    ? ''
    : enderecoSalvoParts.pop() || '';
  const indiceSeparadorCidadeEstado = cidadeEstadoSalvos.lastIndexOf(' - ');
  const cidadeSalva = pacienteEmEdicao?.cidade || (
    indiceSeparadorCidadeEstado >= 0
      ? cidadeEstadoSalvos.slice(0, indiceSeparadorCidadeEstado)
      : cidadeEstadoSalvos
  );
  const estadoSalvo = pacienteEmEdicao?.estado || (
    indiceSeparadorCidadeEstado >= 0
      ? cidadeEstadoSalvos.slice(indiceSeparadorCidadeEstado + 3)
      : enderecoSalvoParts.pop() || ''
  );
  const bairroSalvo = pacienteEmEdicao?.bairro || enderecoSalvoParts.pop() || '';
  const ruaComplementoSalvos = enderecoSalvoParts;
  const ruaNumeroSalvos = pacienteEmEdicao?.logradouro
    ? `${pacienteEmEdicao.logradouro}${pacienteEmEdicao.numero ? `, ${pacienteEmEdicao.numero}` : ''}`
    : ruaComplementoSalvos.shift() || '';
  const indiceNumeroSalvo = ruaNumeroSalvos.lastIndexOf(', ');
  const logradouroSalvo = pacienteEmEdicao?.logradouro || (
    indiceNumeroSalvo >= 0
      ? ruaNumeroSalvos.slice(0, indiceNumeroSalvo)
      : ruaNumeroSalvos
  );
  const numeroSalvo = pacienteEmEdicao?.numero || (
    indiceNumeroSalvo >= 0
      ? ruaNumeroSalvos.slice(indiceNumeroSalvo + 2)
      : ''
  );
  const complementoSalvo = pacienteEmEdicao
    && Object.hasOwn(pacienteEmEdicao, 'complemento')
    ? pacienteEmEdicao.complemento
    : ruaComplementoSalvos.join(' - ');

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];

    if (photoPreviewUrlRef.current) {
      URL.revokeObjectURL(photoPreviewUrlRef.current);
      photoPreviewUrlRef.current = '';
    }

    if (!file) {
      setSelectedPhotoName(pacienteEmEdicao?.foto ? 'Foto atual' : '');
      setPhotoPreview(pacienteEmEdicao?.foto || '');
      setValidationMessage('');
      return;
    }

    if (!file.type.startsWith('image/')) {
      event.target.value = '';
      setSelectedPhotoName(pacienteEmEdicao?.foto ? 'Foto atual' : '');
      setPhotoPreview(pacienteEmEdicao?.foto || '');
      setValidationMessage('Selecione um arquivo de imagem válido.');
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    photoPreviewUrlRef.current = previewUrl;
    setSelectedPhotoName(file.name);
    setPhotoPreview(previewUrl);
    setValidationMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validationMessage) {
      return;
    }

    const form = e.currentTarget;
    const invalidFields = Array.from(form.elements).filter((field) => {
      if (!field.required) return false;

      const missingValue = field.type === 'file'
        ? !field.files?.length
        : !field.value.trim();

      return missingValue || !field.validity.valid;
    });

    if (invalidFields.length) {
      const fieldNames = invalidFields.map((field) => (
        field.labels?.[0]?.textContent.trim()
        || field.getAttribute('aria-label')
        || field.placeholder
        || field.name
      ));
      setValidationMessage(`Confira os campos obrigatórios: ${fieldNames.join(', ')}`);
      if (invalidFields[0].type !== 'file') {
        invalidFields[0].reportValidity();
      }
      return;
    }

    const dados = new FormData(form);
    const foto = dados.get('foto');
    let fotoDataUrl = pacienteEmEdicao?.foto || '';
    if (foto instanceof File && foto.size > 0) {
      try {
        const reader = new FileReader();
        fotoDataUrl = await new Promise((resolve, reject) => {
          reader.onload = () => {
            if (typeof reader.result === 'string') {
              resolve(reader.result);
            } else {
              reject(new Error('Não foi possível ler a foto selecionada.'));
            }
          };
          reader.onerror = () => reject(reader.error || new Error('Não foi possível ler a foto selecionada.'));
          reader.readAsDataURL(foto);
        });
      } catch (error) {
        setValidationMessage(error.message);
        return;
      }
    }

    const valor = (campo) => String(dados.get(campo) || '').trim();
    const endereco = [
      [valor('logradouro'), valor('num')].filter(Boolean).join(', '),
      valor('compl'),
      valor('bairro'),
      [valor('cidade'), valor('estado')].filter(Boolean).join(' - '),
      valor('cep'),
    ].filter(Boolean).join(' - ');

    try {
      salvarPaciente({
        nome: valor('nome'),
        nascimento: valor('nascimento'),
        cpf: valor('cpf'),
        telefone: valor('telefone'),
        email: valor('email'),
        dentista: valor('dentista'),
        endereco,
        cep: valor('cep'),
        logradouro: valor('logradouro'),
        numero: valor('num'),
        complemento: valor('compl'),
        bairro: valor('bairro'),
        cidade: valor('cidade'),
        estado: valor('estado'),
        foto: fotoDataUrl,
      }, pacienteEmEdicao?.id);
      form.reset();
      setSelectedPhotoName('');
      navigate('/inicio');
    } catch (error) {
      setValidationMessage(`Não foi possível salvar o paciente: ${error.message}`);
    }
  };

  const handleGoBack = (e) => {
    e.preventDefault();
    window.history.back();
  };

  const handleCancel = () => {
    formRef.current?.reset();
    setSelectedPhotoName('');
    navigate('/inicio');
  };

  const handleFormChange = (event) => {
    if (event.target.name !== 'foto') {
      setValidationMessage('');
    }
  };

  return (
    <main className={styles.container}>
      <form ref={formRef} onSubmit={handleSubmit} onChange={handleFormChange} id="form" noValidate>
        {/* HEADER DA MAIN */}
        <div className="title-header">
          <a href="#voltar" onClick={handleGoBack}>
            <h1 className="title">
              &lt; {pacienteEmEdicao ? 'Editar paciente' : 'Cadastro de paciente'}
            </h1>
          </a>

          <div className="action-buttons">
            <MiniButtonType1
              type="submit"
              className={`${styles.actionButton} ${styles.salvar}`}
            >
              <BiSave className={styles.actionIcon} aria-hidden="true" />
              {pacienteEmEdicao ? 'Salvar alterações' : 'Salvar'}
            </MiniButtonType1>
            <MiniButtonType2
              type="button"
              className={`${styles.actionButton} ${styles.cancelar}`}
              onClick={handleCancel}
            >
              <BiX className={styles.actionIcon} aria-hidden="true" />
              <p>Cancelar</p>
            </MiniButtonType2>
          </div>
        </div>

        {validationMessage && (
          <p className={styles.validationMessage} role="alert">
            {validationMessage}
          </p>
        )}

        {/* CARD 1 - DADOS PESSOAIS */}
        <div className={styles.card}>
          <div className={styles.cardTitle}>
            <h3>DADOS PESSOAIS</h3>
          </div>

          <div className={styles.cardContent}>
            {/* BLOCO 1 */}
            <div className={styles.block1}>
              <div className={styles.fotoPerfil}>
                <figure>
                  {photoPreview ? (
                    <img
                      src={photoPreview}
                      alt={pacienteEmEdicao?.nome
                        ? `Foto de ${pacienteEmEdicao.nome}`
                        : 'Prévia da foto selecionada'}
                    />
                  ) : (
                    <AvatarPlaceholder
                      width="100%"
                      height="100%"
                      label="Foto do paciente não selecionada"
                    />
                  )}
                </figure>
                <Input
                  type="file"
                  id="add-photo"
                  name="foto"
                  accept="image/*"
                  required={false}
                  aria-label="Foto do paciente"
                  inputRef={photoInputRef}
                  onChange={handlePhotoChange}
                  wrapperClassName={styles.inputField}
                />
                <MiniButtonType2
                  type="button"
                  className={styles.actionButton}
                  onClick={() => photoInputRef.current?.click()}
                >
                  <BiPlus className={styles.actionIcon} aria-hidden="true" />
                  {selectedPhotoName || 'Adicionar foto (opcional)'}
                </MiniButtonType2>
              </div>
            </div>

            {/* BLOCO 2 */}
            <div className={styles.block2}>
              <div>
                <Input
                  type="text"
                  name="nome"
                  id="nome"
                  defaultValue={pacienteEmEdicao?.nome || ''}
                  placeholder="Insira o nome do paciente"
                  label="Nome completo:"
                  wrapperClassName={styles.inputField}
                  labelStyle={{ margin: 0 }}
                />
              </div>

              <div className={styles.nascimentoGroup}>
                <Input
                  type="date"
                  name="nascimento"
                  id="nascimento"
                  defaultValue={pacienteEmEdicao?.nascimento || ''}
                  label="Data de nascimento:"
                  wrapperClassName={styles.inputField}
                  labelStyle={{ margin: 0 }}
                />
              </div>

              <div>
                <Input
                  type="number"
                  name="cpf"
                  id="cpf"
                  defaultValue={pacienteEmEdicao?.cpf || ''}
                  placeholder="Insira somente números"
                  maxLength={11}
                  label="CPF:"
                  wrapperClassName={styles.inputField}
                  labelStyle={{ margin: 0 }}
                />
              </div>
            </div>

            {/* BLOCO 3 */}
            <div className={styles.block3}>
              <div>
                <Input
                  type="number"
                  name="telefone"
                  id="telefone"
                  defaultValue={pacienteEmEdicao?.telefone || ''}
                  placeholder="(DDD) 0 0000-0000"
                  label="Telefone:"
                  wrapperClassName={styles.inputField}
                  labelStyle={{ margin: 0 }}
                />
              </div>

              <div>
                <Input
                  type="email"
                  name="email"
                  id="email"
                  defaultValue={pacienteEmEdicao?.email || ''}
                  placeholder="Insira o email"
                  label="E-mail:"
                  wrapperClassName={styles.inputField}
                  labelStyle={{ margin: 0 }}
                />
              </div>
              <div className={styles.selectField}>
                <label htmlFor="dentista">Dentista responsável:</label>
                <div className={styles.selectWrapper}>
                  <Input
                    as="select"
                    id="dentista"
                    name="dentista"
                    defaultValue={dentistaAtual}
                    className={styles.selectInput}
                    wrapperClassName={styles.inputField}
                    required={false}
                  >
                    <option value="">Nenhum dentista selecionado</option>
                    {opcoesDentistas.map((dentista) => (
                      <option key={dentista} value={dentista}>{dentista}</option>
                    ))}
                  </Input>
                  <BiChevronDown
                    className={styles.selectIcon}
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CARD 2 - ENDEREÇO */}
        <div className={styles.card}>
          <div className={styles.cardTitle}>
            <h3>ENDEREÇO</h3>
          </div>

          <div className={styles.cardContent}>
            {/* BLOCO 1 */}
            <div className={styles.block1}>
              <div className={styles.cepGroup}>
                <div>
                  <Input
                    type="text"
                    name="cep"
                    id="cep"
                    defaultValue={cepSalvo}
                    placeholder="00000-000"
                    className={styles.cepInput}
                    label="CEP:"
                    wrapperClassName={styles.inputField}
                    labelStyle={{ margin: 0 }}
                  />
                </div>
              </div>

              <div>
                <Input
                  type="text"
                  name="logradouro"
                  id="logradouro"
                  defaultValue={logradouroSalvo}
                  placeholder="Rua / Avenida / Alameda"
                  label="Logradouro:"
                  wrapperClassName={styles.inputField}
                  labelStyle={{ margin: 0 }}
                />
              </div>

              <div className={styles.numcompl}>
                <label htmlFor="num" className={styles.numcomplLabel}>
                  Número / Complemento:
                </label>
                <div className={styles.numcomplFields}>
                  <Input
                    type="number"
                    name="num"
                    id="num"
                    defaultValue={numeroSalvo}
                    placeholder="Número"
                    wrapperClassName={styles.inputField}
                  />
                  <Input
                    type="text"
                    name="compl"
                    id="compl"
                    defaultValue={complementoSalvo}
                    placeholder="Bloco / Apto. / Unidade"
                    wrapperClassName={styles.inputField}
                  />
                </div>
              </div>
            </div>

            {/* BLOCO 2 */}
            <div className={styles.block2}>
              <div>
                <Input
                  type="text"
                  name="bairro"
                  id="bairro"
                  defaultValue={bairroSalvo}
                  placeholder="Bairro"
                  label="Bairro:"
                  wrapperClassName={styles.inputField}
                  labelStyle={{ margin: 0 }}
                />
              </div>

              <div>
                <Input
                  type="text"
                  name="cidade"
                  id="cidade"
                  defaultValue={cidadeSalva}
                  placeholder="Cidade"
                  label="Cidade:"
                  wrapperClassName={styles.inputField}
                  labelStyle={{ margin: 0 }}
                />
              </div>

              <div>
                <Input
                  type="text"
                  name="estado"
                  id="estado"
                  defaultValue={estadoSalvo}
                  placeholder="Estado"
                  label="Estado:"
                  wrapperClassName={styles.inputField}
                  labelStyle={{ margin: 0 }}
                />
              </div>
            </div>
          </div>
        </div>
      </form>
    </main>
  );
}