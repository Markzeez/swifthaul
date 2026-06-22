import { View, Text, TextInput, TextInputProps } from "react-native";

interface TextFieldProps extends TextInputProps {
  label?: string;
}

export default function TextField({ label, ...props }: TextFieldProps) {
  return (
    <View className="mb-3.5">
      {label && <Text className="text-muted text-xs mb-1.5">{label}</Text>}
      <TextInput
        placeholderTextColor="#656d76"
        className="bg-surface border border-border rounded-lg px-3.5 py-3 text-text text-sm"
        {...props}
      />
    </View>
  );
}
