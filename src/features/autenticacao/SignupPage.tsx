import { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  criarUsuario,
  type signupFormData,
  signupFormSchema,
} from '@/features/autenticacao/auth.service.tsx';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/shared/components/ui/button.tsx';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card.tsx';
import { Input } from '@/shared/components/ui/input.tsx';
import { Label } from '@/shared/components/ui/label.tsx';

export const SignupPage = () => {
  const navigate = useNavigate();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    handleSubmit,
    register,
    formState: { errors, isSubmitting },
  } = useForm<signupFormData>({
    resolver: zodResolver(signupFormSchema),
    mode: 'onChange',
  });

  async function onSubmit(data: signupFormData) {
    setSubmitError(null);

    try {
      const payload = {
        nome: data.nome,
        email: data.email,
        senha: data.senha,
      };

      await criarUsuario(payload);

      navigate('/log-in');
    } catch (error) {
      setSubmitError(
        typeof error === 'object' &&
          error !== null &&
          'message' in error &&
          typeof error.message === 'string'
          ? error.message
          : 'Não foi possível criar a conta. Tente novamente.'
      );
    }
  }

  return (
    <div className={'flex min-h-screen w-full items-center justify-center p-1.5'}>
      <Card className={'w-full max-w-md'}>
        <CardHeader>
          <CardTitle>Cadastrar conta business.name</CardTitle>
          <CardDescription>
            Preencha os dados para criar sua conta business.name.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            id={'form-sign-up'}
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className={'grid gap-6'}
          >
            <div className={'grid gap-4'}>
              <div className={'grid gap-2'}>
                <Label htmlFor={'nome'}>Nome</Label>
                <Input
                  {...register('nome')}
                  id={'nome'}
                  type={'text'}
                  placeholder={'Digite seu nome'}
                  autoComplete={'name'}
                  aria-invalid={Boolean(errors.nome)}
                  aria-describedby={errors.nome ? 'nome-error' : undefined}
                  required
                />
                {errors.nome?.message && (
                  <p id={'nome-error'} role={'alert'} className={'text-sm text-destructive'}>
                    {errors.nome.message}
                  </p>
                )}
              </div>
              <div className={'grid gap-2'}>
                <Label htmlFor={'email'}>Email</Label>
                <Input
                  {...register('email')}
                  id={'email'}
                  type={'email'}
                  placeholder={'email@exemplo.com'}
                  autoComplete={'email'}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                  required
                />
                {errors.email?.message && (
                  <p id={'email-error'} role={'alert'} className={'text-sm text-destructive'}>
                    {errors.email.message}
                  </p>
                )}
              </div>
              <div className={'grid gap-2'}>
                <Label htmlFor={'senha'}>Senha</Label>
                <Input
                  {...register('senha')}
                  id={'senha'}
                  type={'password'}
                  placeholder={'Digite uma senha'}
                  autoComplete={'new-password'}
                  aria-invalid={Boolean(errors.senha)}
                  aria-describedby={errors.senha ? 'senha-error' : undefined}
                  required
                />
                {errors.senha?.message && (
                  <p id={'senha-error'} role={'alert'} className={'text-sm text-destructive'}>
                    {errors.senha.message}
                  </p>
                )}
              </div>
              <div className={'grid gap-2'}>
                <Label htmlFor={'confirmarSenha'}>Confirmar senha</Label>
                <Input
                  {...register('confirmarSenha')}
                  id={'confirmarSenha'}
                  type={'password'}
                  placeholder={'Repita a senha'}
                  autoComplete={'new-password'}
                  aria-invalid={Boolean(errors.confirmarSenha)}
                  aria-describedby={
                    errors.confirmarSenha ? 'confirmarSenha-error' : undefined
                  }
                  required
                />
                {errors.confirmarSenha?.message && (
                  <p
                    id={'confirmarSenha-error'}
                    role={'alert'}
                    className={'text-sm text-destructive'}
                  >
                    {errors.confirmarSenha.message}
                  </p>
                )}
              </div>
            </div>
            {submitError && (
              <p role={'alert'} className={'text-sm text-destructive'}>
                {submitError}
              </p>
            )}
            <Button type={'submit'} disabled={isSubmitting}>
              {isSubmitting ? 'Cadastrando...' : 'Cadastrar-se'}
            </Button>
          </form>
        </CardContent>
        <CardFooter className={'justify-center gap-1 text-sm'}>
          Já tem uma conta?
          <Button asChild variant={'link'} className={'h-auto p-0'}>
            <Link to={'/log-in'}>Entrar</Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};
