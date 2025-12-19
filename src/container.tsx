import React from 'react';
import PropTypes from 'prop-types';

import Channel, { ChannelData } from './channel';

interface ContainerProps {
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export default class Container extends React.Component<ContainerProps> {
  static contextTypes = {
    'sticky-channel': PropTypes.any,
  };

  static childContextTypes = {
    'sticky-channel': PropTypes.any,
  };

  private channel: Channel;
  private containerRef = React.createRef<HTMLDivElement>();

  constructor(props: ContainerProps) {
    super(props);
    this.channel = new Channel({ inherited: 0, offset: 0, node: null });
  }

  getChildContext() {
    return { 'sticky-channel': this.channel };
  }

  componentWillMount() {
    const parentChannel = (this.context as any)['sticky-channel'] as Channel | undefined;
    if (parentChannel) parentChannel.subscribe(this.updateOffset);
  }

  componentDidMount() {
    const node = this.containerRef.current;
    this.channel.update((data: ChannelData) => {
      data.node = node;
    });
  }

  componentWillUnmount() {
    this.channel.update((data: ChannelData) => {
      data.node = null;
    });

    const parentChannel = (this.context as any)['sticky-channel'] as Channel | undefined;
    if (parentChannel) parentChannel.unsubscribe(this.updateOffset);
  }

  updateOffset = ({ inherited, offset }: ChannelData): void => {
    this.channel.update((data: ChannelData) => {
      data.inherited = inherited + offset;
    });
  };

  render() {
    return (
      <div ref={this.containerRef} {...this.props}>
        {this.props.children}
      </div>
    );
  }
}
