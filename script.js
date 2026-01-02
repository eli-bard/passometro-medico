document.addEventListener('DOMContentLoaded', () => {
    // --- Elementos do DOM ---
    const patientListElement = document.getElementById('patient-list');
    const addPatientBtn = document.getElementById('add-patient-btn');
    const patientNameDisplay = document.getElementById('patient-name-display');
    const patientAgeDisplay = document.getElementById('patient-age-display');
    const patientWeightDisplay = document.getElementById('patient-weight-display');
    const patientDetailsView = document.getElementById('patient-details-view');
    const editPatientDetailsBtn = document.getElementById('edit-patient-details-btn');

    const tabButtons = document.querySelectorAll('.tab-button');
    const tabContents = document.querySelectorAll('.tab-content');

    // Diagnósticos
    const currentDiagnosesList = document.getElementById('current-diagnoses-list');
    const newCurrentDiagnosisInput = document.getElementById('new-current-diagnosis-input');
    const addCurrentDiagnosisBtn = document.getElementById('add-current-diagnosis-btn');
    const previousDiagnosesList = document.getElementById('previous-diagnoses-list');
    const newPreviousDiagnosisInput = document.getElementById('new-previous-diagnosis-input');
    const addPreviousDiagnosisBtn = document.getElementById('add-previous-diagnosis-btn');

    // Medicamentos
    const medicationsList = document.getElementById('medications-list');
    const newMedicationInput = document.getElementById('new-medication-input');
    const addMedicationBtn = document.getElementById('add-medication-btn');

    // Pendências
    const pendenciesList = document.getElementById('pendencies-list');
    const newPendencyInput = document.getElementById('new-pendency-input');
    const addPendencyBtn = document.getElementById('add-pendency-btn');

    // Programação
    const programmingList = document.getElementById('programming-list');
    const newProgrammingInput = document.getElementById('new-programming-input');
    const addProgrammingBtn = document.getElementById('add-programming-btn');

    const savePatientBtn = document.getElementById('save-patient-btn');
    const saveMessage = document.getElementById('save-message');

    // Modal de Edição de Detalhes
    const editPatientModal = document.getElementById('edit-patient-modal');
    const closeModalBtn = editPatientModal.querySelector('.close-button');
    const modalPatientNameInput = document.getElementById('modal-patient-name');
    const modalPatientDobInput = document.getElementById('modal-patient-dob');
    const modalPatientWeightInput = document.getElementById('modal-patient-weight');
    const saveModalDetailsBtn = document.getElementById('save-modal-details-btn');

    // --- Variáveis de Estado ---
    let patients = [];
    let currentPatientId = null;

    // --- Funções Utilitárias ---
    function generateId() {
        return Math.random().toString(36).substring(2, 9);
    }

    function calculateAge(dob) {
        if (!dob) return '--';
        const birthDate = new Date(dob);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age;
    }

    function savePatients() {
        localStorage.setItem('medicalPassometerPatients', JSON.stringify(patients));
        showSaveMessage();
    }

    function loadPatients() {
        const storedPatients = localStorage.getItem('medicalPassometerPatients');
        if (storedPatients) {
            patients = JSON.parse(storedPatients);
        }
        renderPatientList();
        // Se houver pacientes e um paciente selecionado anteriormente, re-selecionar
        const storedCurrentPatientId = localStorage.getItem('medicalPassometerCurrentPatientId');
        if (storedCurrentPatientId && patients.some(p => p.id === storedCurrentPatientId)) {
            selectPatient(storedCurrentPatientId);
        } else if (patients.length > 0) {
            selectPatient(patients[0].id); // Seleciona o primeiro paciente por padrão
        }
    }

    function showSaveMessage() {
        saveMessage.textContent = 'Dados salvos com sucesso!';
        saveMessage.classList.add('show');
        setTimeout(() => {
            saveMessage.classList.remove('show');
        }, 3000);
    }

    // --- Funções de Renderização ---
    function renderPatientList() {
        patientListElement.innerHTML = '';
        if (patients.length === 0) {
            patientListElement.innerHTML = '<li style="text-align: center; color: #aaa; padding: 20px;">Nenhum paciente cadastrado.</li>';
            patientDetailsView.style.display = 'none';
            patientNameDisplay.textContent = 'Selecione um Paciente ou Adicione um Novo';
            patientAgeDisplay.textContent = '--';
            patientWeightDisplay.textContent = '-- kg';
            editPatientDetailsBtn.style.display = 'none';
            return;
        }

        patients.forEach(patient => {
            const li = document.createElement('li');
            li.dataset.id = patient.id;
            li.textContent = patient.name;
            if (patient.id === currentPatientId) {
                li.classList.add('selected');
            }

            const deleteBtn = document.createElement('button');
            deleteBtn.classList.add('patient-delete-btn');
            deleteBtn.innerHTML = '&times;'; // Ícone de "X"
            deleteBtn.title = `Deletar ${patient.name}`;
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation(); // Previne a seleção do paciente ao clicar no botão de deletar
                if (confirm(`Tem certeza que deseja deletar o paciente ${patient.name}?`)) {
                    deletePatient(patient.id);
                }
            });

            li.appendChild(deleteBtn);
            li.addEventListener('click', () => selectPatient(patient.id));
            patientListElement.appendChild(li);
        });
    }

    function renderPatientDetails(patient) {
        if (!patient) {
            patientDetailsView.style.display = 'none';
            return;
        }

        patientNameDisplay.textContent = patient.name;
        patientAgeDisplay.textContent = calculateAge(patient.dob);
        patientWeightDisplay.textContent = `${patient.weight ? patient.weight.toFixed(1) : '--'} kg`;
        patientDetailsView.style.display = 'block';
        editPatientDetailsBtn.style.display = 'inline-block';

        // Renderizar conteúdo das abas
        renderDiagnoses(patient);
        renderMedications(patient);
        renderPendencies(patient);
        renderProgramming(patient);

        // Armazena o ID do paciente atualmente selecionado
        localStorage.setItem('medicalPassometerCurrentPatientId', patient.id);
    }

    function renderDiagnoses(patient) {
        currentDiagnosesList.innerHTML = '';
        patient.diagnoses.current.forEach(diag => {
            currentDiagnosesList.appendChild(createListItem(diag.id, diag.text, 'diagnosis', 'current'));
        });

        previousDiagnosesList.innerHTML = '';
        patient.diagnoses.previous.forEach(diag => {
            previousDiagnosesList.appendChild(createListItem(diag.id, diag.text, 'diagnosis', 'previous'));
        });
    }

    function renderMedications(patient) {
        medicationsList.innerHTML = '';
        patient.medications.forEach(med => {
            medicationsList.appendChild(createListItem(med.id, med.text, 'medication'));
        });
    }

    function renderPendencies(patient) {
        pendenciesList.innerHTML = '';
        patient.pendencies.forEach(item => {
            pendenciesList.appendChild(createListItem(item.id, item.text, 'pendency', null, item.completed));
        });
    }

    function renderProgramming(patient) {
        programmingList.innerHTML = '';
        patient.programming.forEach(item => {
            programmingList.appendChild(createListItem(item.id, item.text, 'programming', null, item.completed));
        });
    }

    function createListItem(id, text, type, subType = null, completed = false) {
        const li = document.createElement('li');
        li.dataset.id = id;

        if (type === 'pendency' || type === 'programming') {
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.checked = completed;
            checkbox.addEventListener('change', (e) => {
                const patient = patients.find(p => p.id === currentPatientId);
                const list = patient[type === 'pendency' ? 'pendencies' : 'programming'];
                const item = list.find(item => item.id === id);
                if (item) {
                    item.completed = e.target.checked;
                    li.classList.toggle('completed', item.completed);
                    savePatients();
                }
            });
            li.appendChild(checkbox);
            li.classList.toggle('completed', completed);
        }

        const span = document.createElement('span');
        span.textContent = text;
        li.appendChild(span);

        const actionsDiv = document.createElement('div');
        actionsDiv.classList.add('item-actions');

        const deleteBtn = document.createElement('button');
        deleteBtn.classList.add('button', 'danger', 'small');
        deleteBtn.textContent = 'Remover';
        deleteBtn.addEventListener('click', () => {
            deleteItem(id, type, subType);
        });
        actionsDiv.appendChild(deleteBtn);

        li.appendChild(actionsDiv);
        return li;
    }

    // --- Funções de Manipulação de Dados ---
    function addPatient() {
        const name = prompt('Nome do novo paciente:');
        if (name && name.trim() !== '') {
            const dob = prompt('Data de Nascimento (AAAA-MM-DD):');
            let weight = parseFloat(prompt('Peso em kg (ex: 75.5):'));
            
            // Validação simples para peso
            if (isNaN(weight) || weight <= 0) {
                alert('Peso inválido. Usando 0.0 kg.');
                weight = 0.0;
            }

            const newPatient = {
                id: generateId(),
                name: name.trim(),
                dob: dob && dob.match(/^\d{4}-\d{2}-\d{2}$/) ? dob : '', // Validação básica de formato de data
                weight: weight,
                diagnoses: { current: [], previous: [] },
                medications: [],
                pendencies: [],
                programming: []
            };
            patients.push(newPatient);
            savePatients();
            renderPatientList();
            selectPatient(newPatient.id);
        } else if (name !== null) { // if user pressed cancel, name will be null
            alert('O nome do paciente não pode ser vazio.');
        }
    }

    function deletePatient(id) {
        patients = patients.filter(p => p.id !== id);
        savePatients();
        currentPatientId = null; // Limpa o paciente selecionado
        renderPatientList();
        // Se houver outros pacientes, selecione o primeiro; caso contrário, limpe os detalhes
        if (patients.length > 0) {
            selectPatient(patients[0].id);
        } else {
            patientDetailsView.style.display = 'none';
            patientNameDisplay.textContent = 'Selecione um Paciente ou Adicione um Novo';
            patientAgeDisplay.textContent = '--';
            patientWeightDisplay.textContent = '-- kg';
            editPatientDetailsBtn.style.display = 'none';
            localStorage.removeItem('medicalPassometerCurrentPatientId');
        }
    }

    function selectPatient(id) {
        currentPatientId = id;
        const patient = patients.find(p => p.id === id);
        renderPatientList(); // Atualiza a seleção na lista
        renderPatientDetails(patient);
    }

    function addItem(type, subType = null) {
        const patient = patients.find(p => p.id === currentPatientId);
        if (!patient) return;

        let inputElement, listToUpdate;
        let itemText;

        switch (type) {
            case 'diagnosis':
                inputElement = subType === 'current' ? newCurrentDiagnosisInput : newPreviousDiagnosisInput;
                listToUpdate = subType === 'current' ? patient.diagnoses.current : patient.diagnoses.previous;
                break;
            case 'medication':
                inputElement = newMedicationInput;
                listToUpdate = patient.medications;
                break;
            case 'pendency':
                inputElement = newPendencyInput;
                listToUpdate = patient.pendencies;
                break;
            case 'programming':
                inputElement = newProgrammingInput;
                listToUpdate = patient.programming;
                break;
        }

        itemText = inputElement.value.trim();
        if (itemText) {
            listToUpdate.push({ id: generateId(), text: itemText, completed: false });
            inputElement.value = '';
            savePatients();
            // Re-renderiza apenas a seção relevante
            if (type === 'diagnosis') renderDiagnoses(patient);
            else if (type === 'medication') renderMedications(patient);
            else if (type === 'pendency') renderPendencies(patient);
            else if (type === 'programming') renderProgramming(patient);
        }
    }

    function deleteItem(id, type, subType = null) {
        const patient = patients.find(p => p.id === currentPatientId);
        if (!patient) return;

        let listToUpdate;
        switch (type) {
            case 'diagnosis':
                listToUpdate = subType === 'current' ? patient.diagnoses.current : patient.diagnoses.previous;
                if (subType === 'current') patient.diagnoses.current = listToUpdate.filter(item => item.id !== id);
                else patient.diagnoses.previous = listToUpdate.filter(item => item.id !== id);
                break;
            case 'medication':
                patient.medications = patient.medications.filter(item => item.id !== id);
                break;
            case 'pendency':
                patient.pendencies = patient.pendencies.filter(item => item.id !== id);
                break;
            case 'programming':
                patient.programming = patient.programming.filter(item => item.id !== id);
                break;
        }

        savePatients();
        // Re-renderiza apenas a seção relevante
        if (type === 'diagnosis') renderDiagnoses(patient);
        else if (type === 'medication') renderMedications(patient);
        else if (type === 'pendency') renderPendencies(patient);
        else if (type === 'programming') renderProgramming(patient);
    }

    // --- Event Listeners ---
    addPatientBtn.addEventListener('click', addPatient);

    // Salvar todas as alterações (para consistência, embora os itens sejam salvos individualmente)
    savePatientBtn.addEventListener('click', () => {
        // Nada precisa ser feito aqui além de salvar, pois os itens são atualizados em tempo real.
        // O botão serve mais como um feedback visual e um gatilho para a mensagem de sucesso.
        savePatients();
    });

    // Navegação por abas
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const tab = button.dataset.tab;

            tabButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            tabContents.forEach(content => content.classList.remove('active'));
            document.getElementById(`tab-content-${tab}`).classList.add('active');
        });
    });

    // Adicionar Diagnósticos
    addCurrentDiagnosisBtn.addEventListener('click', () => addItem('diagnosis', 'current'));
    newCurrentDiagnosisInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addCurrentDiagnosisBtn.click();
    });

    addPreviousDiagnosisBtn.addEventListener('click', () => addItem('diagnosis', 'previous'));
    newPreviousDiagnosisInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addPreviousDiagnosisBtn.click();
    });

    // Adicionar Medicamentos
    addMedicationBtn.addEventListener('click', () => addItem('medication'));
    newMedicationInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addMedicationBtn.click();
    });

    // Adicionar Pendências
    addPendencyBtn.addEventListener('click', () => addItem('pendency'));
    newPendencyInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addPendencyBtn.click();
    });

    // Adicionar Programação
    addProgrammingBtn.addEventListener('click', () => addItem('programming'));
    newProgrammingInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addProgrammingBtn.click();
    });

    // Modal de Edição de Detalhes
    editPatientDetailsBtn.addEventListener('click', () => {
        const patient = patients.find(p => p.id === currentPatientId);
        if (patient) {
            modalPatientNameInput.value = patient.name;
            modalPatientDobInput.value = patient.dob;
            modalPatientWeightInput.value = patient.weight || '';
            editPatientModal.classList.add('active');
        }
    });

    closeModalBtn.addEventListener('click', () => {
        editPatientModal.classList.remove('active');
    });

    window.addEventListener('click', (event) => {
        if (event.target === editPatientModal) {
            editPatientModal.classList.remove('active');
        }
    });

    saveModalDetailsBtn.addEventListener('click', () => {
        const patient = patients.find(p => p.id === currentPatientId);
        if (patient) {
            const newName = modalPatientNameInput.value.trim();
            const newDob = modalPatientDobInput.value;
            const newWeight = parseFloat(modalPatientWeightInput.value);

            if (newName === '') {
                alert('O nome do paciente não pode ser vazio.');
                return;
            }

            patient.name = newName;
            patient.dob = newDob && newDob.match(/^\d{4}-\d{2}-\d{2}$/) ? newDob : '';
            patient.weight = isNaN(newWeight) || newWeight <= 0 ? 0.0 : newWeight;
            savePatients();
            renderPatientList();
            renderPatientDetails(patient); // Re-renderiza para atualizar nome, idade, peso
            editPatientModal.classList.remove('active');
        }
    });

    // --- Inicialização ---
    loadPatients();
});