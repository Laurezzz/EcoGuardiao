document.addEventListener('DOMContentLoaded', () => {

    const radios = document.querySelectorAll('input[type="radio"][name="faixaEtaria"]');
    let lastChecked = null;

    radios.forEach(radio => {
        radio.addEventListener('click', function () {
            if (this === lastChecked) {
                this.checked = false;
                lastChecked = null;
            } else {
                 lastChecked = this;
            }
        });
    });

    const selectRegiao = document.getElementById('regiao');
    const selectIcon = document.querySelector('.custom-select-icon');

    if (selectRegiao && selectIcon) {
        selectRegiao.addEventListener('focus', () => {
            selectIcon.classList.add('rotated');
        });

        selectRegiao.addEventListener('blur', () => {
            selectIcon.classList.remove('rotated');
        });

        selectRegiao.addEventListener('change', () => {
            setTimeout(() => {
                selectIcon.classList.remove('rotated');
            }, 100);
        });
    }


    //--------------------> EFEITO PARALLAX <--------------------

    const nome = document.getElementById('nome');
    const hill1 = document.getElementById('montanha-1');
    const hill4 = document.getElementById('montanha-4');
    const hill5 = document.getElementById('montanha-5');
    const leaf = document.getElementById('folha');

    window.addEventListener('scroll', () => {
        let value = window.scrollY;

        if (nome) nome.style.marginTop = value * 2.5 + 'px';
        if (leaf) {
            leaf.style.top = value * -1.5 + 'px';
            leaf.style.left = value * 1.5 + 'px';
        }
        if (hill5) hill5.style.left = value * 1.5 + 'px';
        if (hill4) hill4.style.left = value * -1.5 + 'px';
        if (hill1) hill1.style.top = value * 1 + 'px';

    })

    const abrirModalBtn = document.querySelector('.abrirModal');
    const fecharModalBtn = document.getElementById('fecharModal');
    const modal = document.getElementById('modal');
    const fundoModal = document.getElementById('fundoModal');
    const formCadastro = document.getElementById('formCadastro');


    const abrirModal2Btn = document.querySelector('.abrirModal2');
    const fecharModal2Btn = document.getElementById('fecharModal2');
    const modal2 = document.getElementById('modal2');
    const fundoModal2 = document.getElementById('fundoModal2');
    const formLogin = document.getElementById('formLogin');


    const alternarModalLinks = document.querySelectorAll('.alternarModal');


    function toggleModal(modalElement, fundoElement) {
        modalElement.classList.toggle('hide');
        fundoElement.classList.toggle('hide');
        if (!modalElement.classList.contains('hide')) {
            modalElement.classList.add('show');
        } else {
            modalElement.classList.remove('show');
        }
    }

    if (abrirModalBtn) abrirModalBtn.addEventListener('click', () => toggleModal(modal, fundoModal));
    if (fecharModalBtn) fecharModalBtn.addEventListener('click', () => toggleModal(modal, fundoModal));
    if (fundoModal) fundoModal.addEventListener('click', () => toggleModal(modal, fundoModal));


    if (abrirModal2Btn) abrirModal2Btn.addEventListener('click', () => toggleModal(modal2, fundoModal2));
    if (fecharModal2Btn) fecharModal2Btn.addEventListener('click', () => toggleModal(modal2, fundoModal2));
    if (fundoModal2) fundoModal2.addEventListener('click', () => toggleModal(modal2, fundoModal2));

    alternarModalLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            if (modal.classList.contains('hide')) {
                toggleModal(modal2, fundoModal2);
                toggleModal(modal, fundoModal);
            } else {
                toggleModal(modal, fundoModal);
                toggleModal(modal2, fundoModal2);
            }
        });
    });


    //--------------------> ENVIAR FOMRULÁRIO DE CADASTRO <--------------------

    if (formCadastro) formCadastro.addEventListener('submit', async (e) => {
        e.preventDefault();

        const nome = document.getElementById('cadastroNome').value;
        const email = document.getElementById('cadastroEmail').value;
        const faixaEtariaElement = document.querySelector('input[name="faixaEtaria"]:checked');
        const faixaEtaria = faixaEtariaElement ? faixaEtariaElement.value : '';
        const senha = document.getElementById('cadastroSenha').value;
        const regiao = document.getElementById('regiao').value;
        const confirmarSenha = document.getElementById('cadastroConfirmarSenha').value;

        if (!nome || !email || !faixaEtaria || !senha || !regiao || !confirmarSenha) {
            alert("É necessário preencher todos os dados! (Incluindo a Faixa Etária e a Região)")
            return;
        }

        if (senha !== confirmarSenha) {
            alert('As senhas não coincidem!');
            return;
        }

        try {
            const response = await fetch('http://localhost:3005/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ nome, email, faixaEtaria, senha, regiao }),
            });

            const data = await response.json();

            if (response.ok) {
                alert('Cadastro realizado com sucesso!');
                toggleModal(modal, fundoModal);
                formCadastro.reset();
            } else {
                alert(data.message || 'Erro ao cadastrar');
            }
        } catch (error) {
            console.error('Erro:', error);
            alert('Erro ao conectar com o servidor');
        }
    });
    

    //--------------------> ENVAIR FORMULÁRIO DE LOGIN <--------------------

    if (formLogin) formLogin.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = document.getElementById('loginEmail').value;
        const senha = document.getElementById('loginSenha').value;

        try {
            const response = await fetch('http://localhost:3005/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, senha }),
            });

            const data = await response.json();

            if (response.ok) {
                alert('Login bem-sucedido!');
                localStorage.setItem('user', JSON.stringify(data.user));
                toggleModal(modal2, fundoModal2);
                formLogin.reset();

                window.location.href = './localizacao/localizacao.html';
            } else {
                alert(data.message || 'E-mail ou senha incorretos');
            }
        } catch (error) {
            console.error('Erro:', error);
            alert('Erro ao conectar com o servidor');
        }
    });
});
