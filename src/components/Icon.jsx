import { icon } from '../ui/icons.js';

export const Html = ({ html }) => <span style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: html }} />;
export const Icon = ({ name, size, cls }) => <Html html={icon(name, { size, cls })} />;
