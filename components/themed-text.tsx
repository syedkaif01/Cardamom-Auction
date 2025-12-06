import React from 'react';
import { Text, TextProps } from 'react-native';

type Props = TextProps & { children?: React.ReactNode };

export const ThemedText: React.FC<Props> = ({ children, style, ...rest }) => {
  return (
    <Text style={style} {...rest}>
      {children}
    </Text>
  );
};

export default ThemedText;
