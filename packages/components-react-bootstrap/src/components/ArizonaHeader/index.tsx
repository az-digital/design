'use client';

import { useId, type ReactNode } from 'react';
import { Col, Container, Navbar, Offcanvas, Row } from 'react-bootstrap';

export type ArizonaHeaderProps = {
  variant?: 'blue' | 'red';
  headerButtons?: boolean;
  homeHref?: string;
  children?: ReactNode;
};

/** The university wordmark and optional mobile search and navigation panel. */
export function ArizonaHeader({
  variant = 'blue',
  headerButtons = false,
  homeHref = '/',
  children,
}: ArizonaHeaderProps) {
  const panelId = useId();
  return (
    <div className={`arizona-header az-fixed-header-on-mobile ${variant === 'red' ? 'bg-red' : 'bg-blue'}`}>
      <Container>
        <Row>
          <Col as="a" xs="auto" className="arizona-logo" href="https://www.arizona.edu" title="The University of Arizona homepage">
            <img className="arizona-line-logo" alt="The University of Arizona Wordmark Line Logo White" src="https://cdn.digital.arizona.edu/logos/v1.0.0/ua_wordmark_line_logo_white_rgb.min.svg" fetchPriority="high" />
          </Col>
          {headerButtons && (
            <Col xs="auto" className="d-lg-none d-flex px-0">
              <Navbar as="div" expand="lg" className="p-0">
                <Navbar.Toggle className="btn btn-arizona-header" aria-controls={panelId} label="Search">
                  <span aria-hidden="true" className="icon material-symbols-rounded">search</span>
                  <span className="icon-text">Search</span>
                </Navbar.Toggle>
                <Navbar.Toggle className="btn btn-arizona-header" aria-controls={panelId} label="Menu">
                  <span aria-hidden="true" className="icon material-symbols-rounded">menu</span>
                  <span className="icon-text">Menu</span>
                </Navbar.Toggle>
                <Navbar.Offcanvas
                  id={panelId}
                  aria-label="Mobile navigation"
                  placement="end"
                  className="mw-100 w-100 bg-white d-flex d-lg-none overflow-y-auto"
                >
                  <Offcanvas.Header className="sticky-top p-0 mb-2 text-bg-blue d-flex justify-content-between align-items-center">
                    <a href={homeHref} className="btn btn-arizona-header">
                      <span aria-hidden="true" className="icon material-symbols-rounded">home</span>
                      <span className="icon-text">Home</span>
                    </a>
                    <Navbar.Toggle className="btn btn-arizona-header" aria-controls={panelId} label="Close">
                      <span aria-hidden="true" className="icon material-symbols-rounded">close</span>
                      <span className="icon-text">Close</span>
                    </Navbar.Toggle>
                  </Offcanvas.Header>
                  {children && <Offcanvas.Body>{children}</Offcanvas.Body>}
                </Navbar.Offcanvas>
              </Navbar>
            </Col>
          )}
        </Row>
      </Container>
    </div>
  );
}
