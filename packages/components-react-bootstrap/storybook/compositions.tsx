import { Children, isValidElement, type ReactElement, type ReactNode } from 'react';
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Col from 'react-bootstrap/Col';
import Container from 'react-bootstrap/Container';
import Offcanvas from 'react-bootstrap/Offcanvas';
import Navbar from 'react-bootstrap/Navbar';
import Row from 'react-bootstrap/Row';
import type {
  ArizonaHeaderProps, ButtonProps, CallToActionCardProps, CardProps,
  IconCardProps, ImageCardProps, LinkCardProps, QuickLinksCardProps, TitleOnImageCardProps,
} from '@az-digital/components-html';

const names = new Map<unknown, string>([
  [Button, 'Button'], [Card, 'Card'], [Card.Body, 'Card.Body'],
  [Card.Title, 'Card.Title'], [Card.Text, 'Card.Text'], [Card.Img, 'Card.Img'],
  [Card.ImgOverlay, 'Card.ImgOverlay'], [Card.Header, 'Card.Header'], [Card.Footer, 'Card.Footer'], [Card.Link, 'Card.Link'],
  [Col, 'Col'], [Container, 'Container'], [Offcanvas.Header, 'Offcanvas.Header'],
  [Navbar, 'Navbar'], [Navbar.Offcanvas, 'Navbar.Offcanvas'],
  [Navbar.Toggle, 'Navbar.Toggle'], [Row, 'Row'],
]);

// Generate the example from the same JSX tree the adapter mounts.
function source(element: ReactElement): string {
  const imports = new Set<string>();
  const format = (node: ReactNode, depth: number): string => {
    const indent = '  '.repeat(depth);
    if (!isValidElement<Record<string, unknown> & { children?: ReactNode }>(node)) {
      return `${indent}{${JSON.stringify(node)}}`;
    }
    const name = typeof node.type === 'string' ? node.type : names.get(node.type);
    if (!name) throw new Error('Unregistered React Bootstrap component in Storybook example.');
    if (typeof node.type !== 'string') imports.add(name.split('.')[0]);
    const { children, ...props } = node.props;
    const attributes = Object.entries(props).flatMap(([key, value]) => {
      if (value === undefined) return [];
      if (value === true) return [` ${key}`];
      if (typeof value === 'string' && !/["&<\r\n]/.test(value)) return [` ${key}="${value}"`];
      return [` ${key}={${JSON.stringify(value)}}`];
    }).join('');
    const content = Children.toArray(children);
    if (!content.length) return `${indent}<${name}${attributes} />`;
    const [child] = content;
    if (content.length === 1 && typeof child === 'string' && child.trim() === child && !/[&<>{}\r\n]/.test(child)) {
      return `${indent}<${name}${attributes}>${child}</${name}>`;
    }
    return `${indent}<${name}${attributes}>\n${content.map((child) => format(child, depth + 1)).join('\n')}\n${indent}</${name}>`;
  };
  const jsx = format(element, 0);
  return `import { ${[...imports].sort().join(', ')} } from 'react-bootstrap';\n\n${jsx}`;
}

export function compositions(mount: (container: HTMLElement, children: ReactNode) => () => void) {
  const example = <Props,>(compose: (props: Props) => ReactElement) => ({
    render: (props: Props, container: HTMLElement) => mount(container, compose(props)),
    source: (props: Props) => source(compose(props)),
  });

  const linkedTitle = (title: string, href: string) => (
    <a href={href} className="stretched-link text-reset text-decoration-none">{title}</a>
  );
  const titleClass = 'h5 fw-bold mb-2';
  const plainTitleClass = `${titleClass} text-azurite`;

  return {
    button: example(({ label, color = 'red', size }: ButtonProps) => {
      const variant = color === 'rain' ? 'sky' : color === 'outline-rain' ? 'outline-sky' : color;
      return <Button type="button" variant={variant} size={size === 'small' ? 'sm' : size === 'large' ? 'lg' : undefined}>{label}</Button>;
    }),
    'brand-header': example(({ variant = 'blue', headerButtons }: ArizonaHeaderProps) => (
      <div className={`arizona-header az-fixed-header-on-mobile ${variant === 'red' ? 'bg-red' : 'bg-blue'}`}>
        <Container>
          <Row>
            <Col as="a" xs="auto" className="arizona-logo" href="https://www.arizona.edu" title="The University of Arizona homepage">
              <img className="arizona-line-logo" alt="The University of Arizona Wordmark Line Logo White" src="https://cdn.digital.arizona.edu/logos/v1.0.0/ua_wordmark_line_logo_white_rgb.min.svg" fetchPriority="high" />
            </Col>
            {headerButtons && (
              <Col xs="auto" className="d-lg-none d-flex px-0">
                <Navbar as="div" expand="lg" className="p-0 border-0">
                  <Navbar.Toggle bsPrefix="btn" className="btn-arizona-header" aria-controls="azMobileNavExample" label="Search">
                    <span aria-hidden="true" className="icon material-symbols-rounded">search</span>
                    <span className="icon-text">Search</span>
                  </Navbar.Toggle>
                  <Navbar.Toggle bsPrefix="btn" className="btn-arizona-header" aria-controls="azMobileNavExample" label="Menu">
                    <span aria-hidden="true" className="icon material-symbols-rounded">menu</span>
                    <span className="icon-text">Menu</span>
                  </Navbar.Toggle>
                  <Navbar.Offcanvas
                    id="azMobileNavExample"
                    aria-label="Mobile navigation"
                    placement="end"
                    className="mw-100 w-100 bg-white d-flex d-lg-none overflow-y-auto"
                  >
                    <Offcanvas.Header className={`sticky-top p-0 mb-2 ${variant === 'red' ? 'text-bg-red' : 'text-bg-blue'} d-flex justify-content-between align-items-center`}>
                      <a href="#" className="btn btn-arizona-header">
                        <span aria-hidden="true" className="icon material-symbols-rounded">home</span>
                        <span className="icon-text">Home</span>
                      </a>
                      <Navbar.Toggle bsPrefix="btn" className="btn-arizona-header" aria-controls="azMobileNavExample" label="Close">
                        <span aria-hidden="true" className="icon material-symbols-rounded">close</span>
                        <span className="icon-text">Close</span>
                      </Navbar.Toggle>
                    </Offcanvas.Header>
                  </Navbar.Offcanvas>
                </Navbar>
              </Col>
            )}
          </Row>
        </Container>
      </div>
    )),
    card: example(({ title, body, header, footer }: CardProps) => (
      <Card className="bg-cloud border-0">
        {header ? <Card.Header>{header}</Card.Header> : null}
        <Card.Body className="text-tinta">
          <Card.Title as="h3" className={plainTitleClass}>{title}</Card.Title>
          {/* As in the HTML example, the caller must sanitize rich text. */}
          <div dangerouslySetInnerHTML={{ __html: body }} />
        </Card.Body>
        {footer ? <Card.Footer>{footer}</Card.Footer> : null}
      </Card>
    )),
    'call-to-action-card': example(({ title, text, button, buttonLink }: CallToActionCardProps) => (
      <Card className="bg-cloud border-0">
        <Card.Body>
          <Card.Title as="h3" className={plainTitleClass}>{title}</Card.Title>
          <Card.Text className="text-tinta">{text}</Card.Text>
          <Button href={buttonLink} variant="red" className="stretched-link mt-3">{button}</Button>
        </Card.Body>
      </Card>
    )),
    'link-card': example(({ title, text, link }: LinkCardProps) => (
      <Card className="bg-cloud hover">
        <Card.Body>
          <Card.Title as="h3" className={titleClass}>{linkedTitle(title, link)}</Card.Title>
          <Card.Text>{text}</Card.Text>
        </Card.Body>
      </Card>
    )),
    'icon-card': example(({ icon, title, text, link }: IconCardProps) => (
      <Card className="bg-cloud hover">
        <Card.Body>
          <span className="card-icon material-symbols-rounded fw-light" style={{ fontVariationSettings: "'FILL' 0" }} aria-hidden="true">{icon}</span>
          <Card.Title as="h3" className={titleClass}>{linkedTitle(title, link)}</Card.Title>
          <Card.Text>{text}</Card.Text>
        </Card.Body>
      </Card>
    )),
    'image-card': example(({ image, imageDescription = '', title, text, link }: ImageCardProps) => (
      <Card className="bg-cloud hover overflow-hidden">
        <div className="overflow-hidden">
          <Card.Img variant="top" className="img-fluid hover-img-zoom-in" src={image} alt={imageDescription} />
        </div>
        <Card.Body>
          <Card.Title as="h3" className={titleClass}>{linkedTitle(title, link)}</Card.Title>
          <Card.Text>{text}</Card.Text>
        </Card.Body>
      </Card>
    )),
    'title-on-image-card': example(({ image, imageDescription = '', title, link }: TitleOnImageCardProps) => (
      <Card className="border-0 hover overflow-hidden">
        <div className="ratio ratio-1x1 overflow-hidden">
          <Card.Img variant="top" className="object-fit-cover hover-img-zoom-in" src={image} alt={imageDescription} />
          <Card.ImgOverlay className="p-0 d-flex flex-column">
            <Card.Title as="h3" className="text-bg-gradient-blue fw-bold h-50 mt-auto mb-0 p-4 d-flex align-items-end h5 hover-text-underline">
              {linkedTitle(title, link)}
            </Card.Title>
          </Card.ImgOverlay>
        </div>
      </Card>
    )),
    'quick-links-card': example(({ title, text, links }: QuickLinksCardProps) => (
      <Card className="bg-cloud border-0">
        <Card.Body>
          <Card.Title as="h3" className={plainTitleClass}>{title}</Card.Title>
          <Card.Text className="text-tinta">{text}</Card.Text>
          <ul className="list-unstyled mb-0">
            {(links ?? []).map(({ label, link }, index) => (
              <li key={index}><Card.Link href={link} className="text-azurite fw-semibold tk-proxima-nova-condensed">{label}</Card.Link></li>
            ))}
          </ul>
        </Card.Body>
      </Card>
    )),
  };
}
