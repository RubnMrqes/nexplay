document.addEventListener('DOMContentLoaded', () => {
    const loginSec = document.getElementById('login-state');
    const signupSec = document.getElementById('signup-state');
    const subtitle = document.getElementById('form-subtitle');

    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');

    const goToSignup = document.getElementById('go-to-signup');
    const goToLogin = document.getElementById('go-to-login');

    function getCsrfToken() {
        const meta = document.querySelector('meta[name="csrf-token"]');
        return meta ? meta.getAttribute('content') : '';
    }

    function mostrarCadastro() {
        loginSec.classList.replace('state-active', 'state-hidden');
        signupSec.classList.replace('state-hidden', 'state-active');
        subtitle.innerText = 'Crie sua conta em segundos';
    }

    function mostrarLogin() {
        signupSec.classList.replace('state-active', 'state-hidden');
        loginSec.classList.replace('state-hidden', 'state-active');
        subtitle.innerText = 'Faça login para continuar';
    }

    function setLoading(form, loading) {
        const button = form.querySelector('.btn-primary');

        if (loading) {
            button.classList.add('is-loading');
            button.disabled = true;
        } else {
            button.classList.remove('is-loading');
            button.disabled = false;
        }
    }

    async function enviarDados(url, dados) {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': getCsrfToken()
            },
            body: JSON.stringify(dados)
        });

        const resultado = await response.json();

        return {
            ok: response.ok,
            statusHttp: response.status,
            resultado
        };
    }

    function irParaTeste(status, email) {
        const emailFormatado = encodeURIComponent(email);
        window.location.href = `/teste/?status=${status}&email=${emailFormatado}`;
    }

    goToSignup.addEventListener('click', mostrarCadastro);
    goToLogin.addEventListener('click', mostrarLogin);

    document.querySelectorAll('.toggle-password').forEach(btn => {
        btn.addEventListener('click', function() {
            const input = this.parentElement.querySelector('.password-input');
            const isPass = input.type === 'password';

            input.type = isPass ? 'text' : 'password';
            this.innerText = isPass ? 'Ocultar' : 'Ver';
        });
    });

    signupForm.addEventListener('submit', async event => {
        event.preventDefault();

        const email = document.getElementById('reg-email').value.trim();
        const senha = document.getElementById('reg-pass').value.trim();

        setLoading(signupForm, true);

        try {
            const resposta = await enviarDados('/api/cadastrar/', {
                email,
                senha
            });

            if (resposta.resultado.status === 'conta_criada') {
                irParaTeste('conta_criada', email);
                return;
            }

            if (resposta.resultado.status === 'conta_existente') {
                irParaTeste('conta_existente', email);
                return;
            }

            alert(resposta.resultado.mensagem || 'Erro ao cadastrar.');

        } catch (error) {
            alert('Erro ao conectar com o servidor.');
        } finally {
            setLoading(signupForm, false);
        }
    });

    loginForm.addEventListener('submit', async event => {
        event.preventDefault();

        const email = document.getElementById('login-email').value.trim();
        const senha = document.getElementById('login-pass').value.trim();

        setLoading(loginForm, true);

        try {
            const resposta = await enviarDados('/api/login/', {
                email,
                senha
            });

            if (resposta.resultado.status === 'conta_logada') {
                irParaTeste('conta_logada', email);
                return;
            }

            if (resposta.resultado.status === 'conta_nao_existente') {
                irParaTeste('conta_nao_existente', email);
                return;
            }

            if (resposta.resultado.status === 'senha_incorreta') {
                irParaTeste('senha_incorreta', email);
                return;
            }

            alert(resposta.resultado.mensagem || 'Erro ao fazer login.');

        } catch (error) {
            alert('Erro ao conectar com o servidor.');
        } finally {
            setLoading(loginForm, false);
        }
    });
});