import PropTypes from 'prop-types';
import React from 'react';

import Channel, { ChannelData } from './channel';

const monitoredEventNames = [
  'resize',
  'scroll',
  'touchstart',
  'touchmove',
  'touchend',
  'pageshow',
  'load',
] as const;

interface StickyProps {
  bottomOffset?: number;
  className?: string;
  isActive?: boolean;
  onStickyStateChange?: (isSticky: boolean) => void;
  stickyClassName?: string;
  stickyStyle?: React.CSSProperties;
  style?: React.CSSProperties;
  topOffset?: number;
  children?: React.ReactNode;
}

interface StickyState {
  isSticky?: boolean;
  height?: number;
  width?: number;
  xOffset?: number;
  containerOffset?: number;
  distanceFromBottom?: number;
}

export default class Sticky extends React.Component<StickyProps, StickyState> {
  static propTypes = {
    bottomOffset: PropTypes.number,
    className: PropTypes.string,
    isActive: PropTypes.bool,
    onStickyStateChange: PropTypes.func,
    stickyClassName: PropTypes.string,
    stickyStyle: PropTypes.object,
    style: PropTypes.object,
    topOffset: PropTypes.number,
  };

  static defaultProps: StickyProps = {
    bottomOffset: 0,
    className: '',
    isActive: true,
    onStickyStateChange: () => {},
    stickyClassName: 'sticky',
    stickyStyle: {},
    style: {},
    topOffset: 0,
  };

  static contextTypes = {
    'sticky-channel': PropTypes.any,
  };

  private propKeys: string[] = [];
  private channel?: Channel;
  private containerNode: HTMLElement | null = null;
  private placeholderRef = React.createRef<HTMLDivElement>();
  private childrenRef = React.createRef<HTMLDivElement>();

  state: StickyState = {};

  componentDidMount() {
    this.channel = (this.context as any)['sticky-channel'] as Channel;
    this.channel.subscribe(this.updateContext);

    this.on(monitoredEventNames, this.recomputeState);
    this.recomputeState();

    this.propKeys = Object.keys(this.props);
  }

  componentWillReceiveProps() {
    this.recomputeState();
  }

  shouldComponentUpdate(newProps: StickyProps, newState: StickyState): boolean {
    // Have we changed the number of props?
    if (Object.keys(newProps).length !== this.propKeys.length) return true;

    // Have we changed any prop values?
    const valuesChanged = this.propKeys.some(
      (key) =>
        newProps.hasOwnProperty(key) &&
        (newProps as any)[key] !== (this.props as any)[key]
    );
    if (valuesChanged) return true;

    // Have we changed any state that will always impact rendering?
    const state = this.state;
    if (newState.isSticky !== state.isSticky) return true;

    // If we are sticky, have we changed any state that will impact rendering?
    if (state.isSticky) {
      if (newState.height !== state.height) return true;
      if (newState.width !== state.width) return true;
      if (newState.xOffset !== state.xOffset) return true;
      if (newState.containerOffset !== state.containerOffset) return true;
      if (newState.distanceFromBottom !== state.distanceFromBottom) return true;
    }

    return false;
  }

  componentDidUpdate() {
    this.propKeys = Object.keys(this.props);
  }

  componentWillUnmount() {
    this.off(monitoredEventNames, this.recomputeState);
    if (this.channel) {
      this.channel.unsubscribe(this.updateContext);
    }
  }

  render() {
    const placeholderStyle: React.CSSProperties = { paddingBottom: 0 };
    let className = this.props.className || '';

    // To ensure that this component becomes sticky immediately on mobile devices instead
    // of disappearing until the scroll event completes, we add `transform: translateZ(0)`
    // to 'kick' rendering of this element to the GPU
    // @see http://stackoverflow.com/questions/32875046
    let style: React.CSSProperties = {
      transform: 'translateZ(0)',
      ...this.props.style,
    };

    if (this.state.isSticky) {
      const stickyStyle: React.CSSProperties = {
        position: 'fixed',
        top: this.state.containerOffset,
        left: this.state.xOffset,
        width: this.state.width,
      };

      const bottomLimit =
        (this.state.distanceFromBottom || 0) -
        (this.state.height || 0) -
        (this.props.bottomOffset || 0);
      if ((this.state.containerOffset || 0) > bottomLimit) {
        stickyStyle.top = bottomLimit;
      }

      placeholderStyle.paddingBottom = this.state.height;

      className += ` ${this.props.stickyClassName}`;
      style = { ...style, ...stickyStyle, ...this.props.stickyStyle };
    }

    const {
      topOffset,
      isActive,
      stickyClassName,
      stickyStyle,
      bottomOffset,
      onStickyStateChange,
      ...props
    } = this.props;

    return (
      <div>
        <div ref={this.placeholderRef} style={placeholderStyle}></div>
        <div {...props} ref={this.childrenRef} className={className} style={style}>
          {this.props.children}
        </div>
      </div>
    );
  }

  getXOffset(): number {
    return this.placeholderRef.current?.getBoundingClientRect().left || 0;
  }

  getWidth(): number {
    return this.placeholderRef.current?.getBoundingClientRect().width || 0;
  }

  getHeight(): number {
    return this.childrenRef.current?.getBoundingClientRect().height || 0;
  }

  getDistanceFromTop(): number {
    return this.placeholderRef.current?.getBoundingClientRect().top || 0;
  }

  getDistanceFromBottom(): number {
    if (!this.containerNode) return 0;
    return this.containerNode.getBoundingClientRect().bottom;
  }

  isSticky(): boolean {
    if (!this.props.isActive) return false;

    const fromTop = this.getDistanceFromTop();
    const fromBottom = this.getDistanceFromBottom();

    const topBreakpoint =
      (this.state.containerOffset || 0) - (this.props.topOffset || 0);
    const bottomBreakpoint =
      (this.state.containerOffset || 0) + (this.props.bottomOffset || 0);

    return fromTop <= topBreakpoint && fromBottom >= bottomBreakpoint;
  }

  updateContext = ({ inherited, node }: ChannelData): void => {
    this.containerNode = node;
    this.setState({
      containerOffset: inherited,
      distanceFromBottom: this.getDistanceFromBottom(),
    });
  };

  recomputeState = (): void => {
    const isSticky = this.isSticky();
    const height = this.getHeight();
    const width = this.getWidth();
    const xOffset = this.getXOffset();
    const distanceFromBottom = this.getDistanceFromBottom();
    const hasChanged = this.state.isSticky !== isSticky;

    this.setState({ isSticky, height, width, xOffset, distanceFromBottom });

    if (hasChanged) {
      if (this.channel) {
        this.channel.update((data: ChannelData) => {
          data.offset = isSticky ? height : 0;
        });
      }

      if (this.props.onStickyStateChange) {
        this.props.onStickyStateChange(isSticky);
      }
    }
  };

  on(events: readonly string[], callback: EventListener): void {
    events.forEach((evt) => {
      window.addEventListener(evt, callback, true);
    });
  }

  off(events: readonly string[], callback: EventListener): void {
    events.forEach((evt) => {
      window.removeEventListener(evt, callback, true);
    });
  }
}
