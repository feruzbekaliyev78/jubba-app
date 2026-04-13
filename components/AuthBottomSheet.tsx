import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Animated, Pressable, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
interface Props { visible: boolean; onClose: () => void; }
export default function AuthBottomSheet({ visible, onClose }: Props) {
  const slide = useRef(new Animated.Value(400)).current;
  const bg = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.spring(slide,{toValue:visible?0:400,damping:20,stiffness:200,useNativeDriver:true}),
      Animated.timing(bg,{toValue:visible?1:0,duration:250,useNativeDriver:true}),
    ]).start();
  }, [visible]);
  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onClose}>
      <KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==='ios'?'padding':undefined}>
        <Animated.View style={[s.backdrop,{opacity:bg}]}><Pressable style={{flex:1}} onPress={onClose}/></Animated.View>
        <Animated.View style={[s.sheet,{transform:[{translateY:slide}]}]}>
          <View style={s.handle}/>
          <Text style={s.title}>Войди в Jubba</Text>
          <Text style={s.sub}>Сохраняй, покупай, следи за трендами</Text>
          <View style={s.phoneRow}>
            <Text style={{fontSize:20}}>🇺🇿</Text>
            <Text style={{fontSize:14,color:'#888',marginLeft:6}}>+998</Text>
            <TextInput style={s.input} placeholder="90 123 45 67" placeholderTextColor="#bbb" keyboardType="phone-pad" maxLength={12}/>
          </View>
          <TouchableOpacity style={s.btn} onPress={onClose}><Text style={s.btnT}>Получить SMS код →</Text></TouchableOpacity>
          <Text style={s.terms}>Нажимая кнопку ты соглашаешься с условиями использования Jubba</Text>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
const s = StyleSheet.create({
  backdrop:{...StyleSheet.absoluteFillObject,backgroundColor:'rgba(0,0,0,0.5)'},
  sheet:{position:'absolute',bottom:0,left:0,right:0,backgroundColor:'#fff',borderTopLeftRadius:28,borderTopRightRadius:28,padding:24,paddingBottom:44},
  handle:{width:40,height:4,backgroundColor:'#ddd',borderRadius:2,alignSelf:'center',marginBottom:20},
  title:{fontSize:24,fontWeight:'800',color:'#111',marginBottom:6},
  sub:{fontSize:13,color:'#888',marginBottom:24},
  phoneRow:{flexDirection:'row',alignItems:'center',borderWidth:1.5,borderColor:'#eee',borderRadius:14,padding:12,paddingHorizontal:16,marginBottom:16},
  input:{flex:1,fontSize:15,color:'#111',fontWeight:'500',marginLeft:8},
  btn:{backgroundColor:'#111',borderRadius:14,padding:16,alignItems:'center'},
  btnT:{color:'#fff',fontSize:15,fontWeight:'700'},
  terms:{fontSize:10,color:'#bbb',textAlign:'center',marginTop:12,lineHeight:15},
});
