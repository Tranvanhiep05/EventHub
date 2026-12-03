import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import type { Root } from '../navigation';
import { type Profile, useEventHub } from '../store';
import { color } from '../theme';
import { Brand, Button, Content, Field, Header, IconButton, LinkButton, Screen, ui } from '../ui';

type AuthProps = NativeStackScreenProps<Root, 'SignIn'> | NativeStackScreenProps<Root, 'SignUp'>;

export function Auth({ navigation, route }: AuthProps) {
  const signup = route.name === 'SignUp';
  const title = signup ? 'Đăng ký' : 'Đăng nhập';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const { continueAs } = useEventHub();

  const open = (profile: Profile | null) => {
    continueAs(profile);
    navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
  };

  const submit = () => {
    const address = email.trim().toLowerCase();
    if (signup && name.trim().length < 2) return setError('Nhập tên của bạn (ít nhất 2 ký tự).');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) return setError('Nhập một địa chỉ email hợp lệ.');
    if (password.length < 6) return setError('Mật khẩu cần ít nhất 6 ký tự.');
    if (signup && password !== confirm) return setError('Mật khẩu xác nhận chưa khớp.');
    open({ name: name.trim() || address.split('@')[0], email: address });
  };

  return (
    <Screen>
      <LinearGradient colors={['#FAF2FD', '#FFFFFF', '#F1F0FF']} style={s.fill} />
      <Header title="" back={navigation.goBack} />
      <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Content style={s.wrap}>
          <View style={s.logo}><Brand /></View>
          <Text accessibilityRole="header" style={ui.title}>{title}</Text>
          <Text style={ui.body}>Bản demo. Bạn có thể dùng email và mật khẩu mẫu.</Text>
          {signup && <Field icon="user" accessibilityLabel="Họ và tên" placeholder="Họ và tên" value={name} onChangeText={setName} autoCapitalize="words" />}
          <Field icon="mail" accessibilityLabel="Email" placeholder="Email" autoCapitalize="none" autoCorrect={false} keyboardType="email-address" value={email} onChangeText={setEmail} />
          <Field icon="lock" accessibilityLabel="Mật khẩu" placeholder="Mật khẩu" value={password} onChangeText={setPassword} autoCapitalize="none" secureTextEntry={!show}
            end={<IconButton label={show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'} name={show ? 'eye-off' : 'eye'} onPress={() => setShow(!show)} style={s.eye} />} />
          {signup && <Field icon="shield" accessibilityLabel="Xác nhận mật khẩu" placeholder="Xác nhận mật khẩu" value={confirm} onChangeText={setConfirm} secureTextEntry={!show} />}
          {!!error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
          <Button title={title} onPress={submit} />
          <View style={s.divider}><View style={s.rule} /><Text style={ui.label}>HOẶC</Text><View style={s.rule} /></View>
          <Button title="Tiếp tục với tư cách khách" icon="user" kind="outline" onPress={() => open(null)} />
          <View style={s.switch}>
            <Text style={ui.body}>{signup ? 'Đã có tài khoản?' : 'Chưa có tài khoản?'}</Text>
            <LinkButton title={signup ? 'Đăng nhập' : 'Đăng ký'} onPress={() => navigation.replace(signup ? 'SignIn' : 'SignUp')} />
          </View>
        </Content>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  fill: { ...StyleSheet.absoluteFill },
  wrap: { paddingHorizontal: 26, gap: 13 },
  logo: { alignItems: 'center', paddingBottom: 12 },
  eye: { width: 37, height: 37, backgroundColor: 'transparent' },
  error: { color: color.red, fontSize: 13, fontWeight: '600' },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 11, marginVertical: 3 },
  rule: { flex: 1, height: 1, backgroundColor: color.line },
  switch: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
});
